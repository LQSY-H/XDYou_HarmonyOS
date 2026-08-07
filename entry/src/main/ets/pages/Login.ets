import { router } from '@kit.ArkUI';
import { image } from '@kit.ImageKit';
import { inputMethod } from '@kit.IMEKit';
import { PreferenceUtil } from '../common/database/PreferenceUtil';
import {
  CasLoginService,
  TrackPoint,
  SliderPuzzle,
  PuzzleImages,
  LoginProgress,
  CasFormFields,
  ReAuthSmsResult
} from '../services/CasLoginService';
import { EhallService } from '../services/EhallService';
import { UserInfoService } from '../services/UserInfoService';
import { ToastUtil } from '../common/utils/ToastUtil';
import { hilog } from '@kit.PerformanceAnalysisKit';

/**
 * 登录页：学号 + 统一认证密码，密码经 AES 加密，并完成滑块验证码。
 * 登录成功后写入本地登录态并预加载首页数据。
 */
@Entry
@Component
struct Login {
  @State username: string = '';
  @State password: string = '';
  @State passwordVisible: boolean = false;
  @State statusText: string = '';
  @State isSubmitting: boolean = false;

  // 滑块验证码状态
  @State showCaptcha: boolean = false;
  @State sliderLeftPx: number = 0;
  @State captchaError: string = '';
  @State puzzleBigPm: image.PixelMap | null = null;
  @State puzzleSmallPm: image.PixelMap | null = null;

  // 二次认证（短信 6 位验证码）
  @State showReAuth: boolean = false;
  @State reAuthPhone: string = '';
  @State reAuthCode: string = '';
  @State reAuthMsg: string = '';
  @State reAuthError: string = '';
  @State reAuthCountdown: number = 0;
  @State reAuthSending: boolean = false;
  @State reAuthSubmitting: boolean = false;

  private cas: CasLoginService = CasLoginService.getInstance();
  private tracks: TrackPoint[] = [];
  private dragStartX: number = 0;
  private lastRecordTime: number = 0;
  private lastTrackA: number = -999;
  private lastTrackB: number = -999;
  private activePointer: number = -1;
  private formFields: CasFormFields | null = null;
  private captchaSmallBase64: string = '';
  private readonly RECORD_INTERVAL_MS: number = 20;
  private readonly RECORD_DISTANCE_PX: number = 2;
  private readonly THUMB_SIZE: number = 42;
  private readonly dragLimit: number = 240;
  private reAuthUrl: string = '';
  private reAuthTimerId: number = -1;

  private hideKeyboard(): void {
    try {
      const controller = inputMethod.getInputMethodController();
      controller.stopInputSession();
    } catch (e) {
    }
  }

  aboutToAppear(): void {
    this.username = PreferenceUtil.getString('ids_account');
    this.password = PreferenceUtil.getString('login_password');
  }

  aboutToDisappear(): void {
    if (this.reAuthTimerId !== -1) {
      clearInterval(this.reAuthTimerId);
      this.reAuthTimerId = -1;
    }
  }

  async doLogin(): Promise<void> {
    if (this.username.length === 0) {
      ToastUtil.show('请输入学号');
      return;
    }
    if (this.password.length === 0) {
      ToastUtil.show('请输入密码');
      return;
    }
    await PreferenceUtil.putString('ids_account', this.username);
    await PreferenceUtil.putString('login_password', this.password);
    this.statusText = '';
    this.captchaError = '';
    this.isSubmitting = true;
    this.tracks = [];
    this.sliderLeftPx = 0;
    this.formFields = null;

    try {
      const fields: CasFormFields = await this.cas.getLoginPageForm((p: LoginProgress) => {
        this.statusText = p.message;
      });

      // 已有有效 TGC，直接自动登录成功
      if (!fields.execution) {
        await PreferenceUtil.putBool('is_logged_in', true);
        await PreferenceUtil.putBool('is_guest', false);
        this.statusText = '自动登录成功！';
        this.finishLogin();
        return;
      }

      this.formFields = fields;
      const puzzle: SliderPuzzle = await this.cas.getSliderCaptcha((p: LoginProgress) => {
        this.statusText = p.message;
      });
      this.captchaSmallBase64 = puzzle.smallImage;
      const imgs: PuzzleImages = this.cas.getPuzzleImages(puzzle);
      this.puzzleBigPm = await this.bytesToPixelMap(imgs.bigPm);
      this.puzzleSmallPm = await this.bytesToPixelMap(imgs.smallPm);
      this.showCaptcha = true;
      this.statusText = '请拖动滑块完成验证';
      this.isSubmitting = false;
    } catch (e) {
      this.statusText = '加载失败：' + String(e);
      this.isSubmitting = false;
    }
  }

  async doSubmit(): Promise<void> {
    if (this.tracks.length === 0) {
      this.captchaError = '请拖动滑块';
      return;
    }
    if (this.formFields === null) {
      this.captchaError = '表单数据丢失，请重试';
      return;
    }

    this.isSubmitting = true;
    this.captchaError = '';
    this.statusText = '正在验证...';

    try {
      const verified: boolean = await this.cas.verifySliderCaptcha(this.tracks, this.captchaSmallBase64);
      if (!verified) {
        throw new Error('验证码校验失败');
      }

      this.statusText = '正在登录...';
      const success: boolean = await this.cas.postLogin(
        this.username,
        this.password,
        this.formFields,
        (p: LoginProgress) => {
          this.statusText = p.message;
        }
      );

      if (success) {
        await PreferenceUtil.putBool('is_logged_in', true);
        await PreferenceUtil.putBool('is_guest', false);
        hilog.info(0x0000, 'Login', 'login success, is_logged_in persisted');
        EhallService.getInstance().clearSessionCache();
        this.cas.checkWhetherPostgraduate();
        this.fetchUserInfo();
        this.statusText = '登录成功！';
        this.finishLogin();
      } else {
        const reauth: string = this.cas.lastReAuthLocation;
        if (reauth.length > 0 && this.cas.isReAuthLocation(reauth)) {
          hilog.info(0x0000, 'Login', 're-auth required: %{public}s', reauth);
          // 滑块验证通过后，还需要短信二次认证（独立 6 位验证码）
          this.reAuthUrl = reauth;
          this.reAuthCode = '';
          this.reAuthMsg = '';
          this.reAuthError = '';
          this.showReAuth = true;
          this.sendReAuthSms();
        } else {
          this.statusText = '登录失败，请重试';
          this.toForm();
        }
      }
    } catch (e) {
      this.statusText = String(e);
      this.toForm();
      this.isSubmitting = false;
    }
  }

  // 异步拉取用户信息（不阻塞登录跳转）
  private fetchUserInfo(): void {
    try {
      UserInfoService.getInstance().fetchFromEhall(this.username).then((ok: boolean) => {
        if (ok) {
          PreferenceUtil.putBool('user_info_initialized', true);
        }
      }).catch(() => {
      });
    } catch (e) {
    }
  }

  // ==================== 二次认证 ====================

  private sendReAuthSms(): void {
    this.reAuthSending = true;
    this.reAuthError = '';
    this.cas.sendReAuthSms(this.username, this.reAuthUrl).then((result: ReAuthSmsResult) => {
      this.reAuthPhone = result.mobile;
      this.reAuthMsg = result.message + (result.mobile.length > 0 ? '（' + result.mobile + '）' : '');
      if (this.reAuthTimerId !== -1) {
        clearInterval(this.reAuthTimerId);
      }
      this.reAuthCountdown = result.retrySeconds > 0 ? result.retrySeconds : 60;
      this.reAuthTimerId = setInterval(() => {
        this.reAuthCountdown--;
        if (this.reAuthCountdown <= 0 && this.reAuthTimerId !== -1) {
          clearInterval(this.reAuthTimerId);
          this.reAuthTimerId = -1;
        }
      }, 1000);
    }).catch((e: Error) => {
      this.reAuthError = String(e);
    }).finally(() => {
      this.reAuthSending = false;
    });
  }

  private doReAuthSubmit(): void {
    if (this.reAuthCode.trim().length < 6) {
      this.reAuthError = '请输入 6 位短信验证码';
      return;
    }
    this.reAuthSubmitting = true;
    this.reAuthError = '';
    this.cas.submitReAuthCode(this.reAuthCode, this.reAuthUrl).then((location: string) => {
      return this.cas.followLoginRedirects(location);
    }).then(async (ok: boolean) => {
      this.reAuthSubmitting = false;
      if (ok) {
        this.showReAuth = false;
        await PreferenceUtil.putBool('is_logged_in', true);
        await PreferenceUtil.putBool('is_guest', false);
        hilog.info(0x0000, 'Login', 're-auth success, is_logged_in persisted');
        EhallService.getInstance().clearSessionCache();
        this.fetchUserInfo();
        this.statusText = '登录成功！';
        this.finishLogin();
      } else {
        // 票据跳转未完成时，再直接校验一次 ehall 登录态
        EhallService.getInstance().checkEhallLogin().then((verified: boolean) => {
          if (verified) {
            this.showReAuth = false;
            PreferenceUtil.putBool('is_logged_in', true);
            PreferenceUtil.putBool('is_guest', false);
            EhallService.getInstance().clearSessionCache();
            this.fetchUserInfo();
            this.statusText = '登录成功！';
            this.finishLogin();
          } else {
            this.reAuthError = '二次认证完成，但登录状态校验失败，请重试';
          }
        }).catch(() => {
          this.reAuthError = '二次认证完成，但登录状态校验失败，请重试';
        });
      }
    }).catch((e: Error) => {
      this.reAuthSubmitting = false;
      this.reAuthError = String(e);
    });
  }

  @Builder
  reAuthDialog() {
    Column() {
      Scroll() {
        Column() {
      Row() {
        Text('安全验证')
          .fontSize(16)
          .fontWeight(FontWeight.Bold)
          .fontColor('#182431')
        Blank()
        Text('✕')
          .fontSize(18)
          .fontColor('#999999')
          .onClick(() => {
            this.showReAuth = false;
          })
      }
      .width('100%')
      .margin({ bottom: 10 })

      Text('为保护账号安全，本次登录需要进行短信二次认证')
        .fontSize(13)
        .fontColor('#667085')
        .lineHeight(20)
        .width('100%')
      if (this.reAuthMsg.length > 0) {
        Text(this.reAuthMsg)
          .fontSize(13)
          .fontColor('#3f5f90')
          .margin({ top: 8 })
          .width('100%')
      }

      TextInput({ placeholder: '请输入 6 位验证码', text: this.reAuthCode })
        .width('100%')
        .height(44)
        .fontSize(16)
        .type(InputType.Number)
        .maxLength(6)
        .backgroundColor('#f7f7ff')
        .borderRadius(8)
        .padding({ left: 12, right: 12 })
        .margin({ top: 12 })
        .onChange((value: string) => {
          this.reAuthCode = value;
        })

      if (this.reAuthError.length > 0) {
        Text(this.reAuthError)
          .fontSize(13)
          .fontColor('#e15759')
          .margin({ top: 8 })
          .width('100%')
      }

      Row() {
        Button(this.reAuthCountdown > 0 ? this.reAuthCountdown.toString() + 's 后重发' : '发送验证码')
          .height(38)
          .fontSize(13)
          .backgroundColor(this.reAuthCountdown > 0 ? '#C0C8D4' : '#3f5f90')
          .fontColor('#ffffff')
          .layoutWeight(1)
          .enabled(this.reAuthCountdown === 0 && !this.reAuthSending)
          .onClick(() => {
            this.hideKeyboard();
            this.sendReAuthSms();
          })
        Button(this.reAuthSubmitting ? '验证中...' : '确认')
          .height(38)
          .fontSize(14)
          .backgroundColor('#3f5f90')
          .fontColor('#ffffff')
          .layoutWeight(1)
          .margin({ left: 10 })
          .enabled(!this.reAuthSubmitting)
          .onClick(() => {
            this.hideKeyboard();
            this.doReAuthSubmit();
          })
      }
      .width('100%')
      .margin({ top: 14 })
        }
        .width('100%')
      }
      .width('100%')
      .height(360)
      .scrollBar(BarState.Off)
    }
    .width('86%')
    .padding(20)
    .backgroundColor('#ffffff')
    .borderRadius(16)
    .margin({ bottom: 24 })
  }

  private finishLogin(): void {
    setTimeout(async () => {
      try {
        await this.getUIContext().getRouter().replaceUrl({ url: 'pages/MainTabs' });
      } catch (e) {
        hilog.error(0x0000, 'Login', 'replaceUrl failed: %{public}s', JSON.stringify(e));
        ToastUtil.show('页面跳转失败：' + String(e));
        // 兜底：使用兼容路由 API 再试一次
        try {
          router.replaceUrl({ url: 'pages/MainTabs' });
        } catch (e2) {
          hilog.error(0x0000, 'Login', 'fallback replaceUrl failed: %{public}s', JSON.stringify(e2));
        }
      }
    }, 400);
  }

  toForm(): void {
    this.showCaptcha = false;
    this.isSubmitting = false;
  }

  resetCaptcha(msg: string): void {
    this.tracks = [];
    this.sliderLeftPx = 0;
    this.captchaError = msg;
    this.isSubmitting = false;
  }

  private handleTouch(event: TouchEvent): void {
    if (this.isSubmitting) {
      return;
    }
    if (event.type === TouchType.Down) {
      const touch: TouchObject = event.touches[0];
      this.activePointer = touch.id;
      this.dragStartX = touch.x;
      this.lastRecordTime = Date.now();
      this.tracks = [{ a: 0, b: 0, c: 0 }];
      this.lastTrackA = 0;
      this.lastTrackB = 0;
      this.captchaError = '';
    } else if (event.type === TouchType.Move) {
      const touch: TouchObject | undefined = event.touches.find((t: TouchObject) => t.id === this.activePointer);
      if (touch === undefined) {
        return;
      }
      const dx: number = touch.x - this.dragStartX;
      if (dx < 0 || dx > this.dragLimit) {
        return;
      }
      this.sliderLeftPx = dx;
      const now: number = Date.now();
      const elapsed: number = now - this.lastRecordTime;
      if (elapsed < this.RECORD_INTERVAL_MS) {
        return;
      }
      const a: number = Math.round(dx);
      const b: number = Math.round(0);
      const dist: number = (a - this.lastTrackA) * (a - this.lastTrackA) + (b - this.lastTrackB) * (b - this.lastTrackB);
      if (dist < this.RECORD_DISTANCE_PX * this.RECORD_DISTANCE_PX) {
        return;
      }
      this.tracks.push({ a: a, b: b, c: elapsed });
      this.lastTrackA = a;
      this.lastTrackB = b;
      this.lastRecordTime = now;
    } else if (event.type === TouchType.Up || event.type === TouchType.Cancel) {
      this.activePointer = -1;
      if (event.type === TouchType.Up && this.tracks.length > 0) {
        const finalDx: number = this.sliderLeftPx;
        this.tracks.push({ a: Math.round(finalDx), b: 0, c: Date.now() - this.lastRecordTime });
        this.doSubmit();
      }
    }
  }

  private async bytesToPixelMap(data: Uint8Array): Promise<image.PixelMap> {
    const buffer: ArrayBuffer = data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength);
    const imageSource: image.ImageSource = image.createImageSource(buffer);
    const opts: image.DecodingOptions = { desiredSize: { width: 280, height: 155 } };
    const pm: image.PixelMap = await imageSource.createPixelMap(opts);
    return pm;
  }

  private thumbOffset(): number {
    return Math.max(0, Math.min(this.sliderLeftPx - 1, 280 - this.THUMB_SIZE));
  }

  @Builder
  loginForm() {
    Column() {
      Image($r('app.media.logo'))
        .width(84)
        .height(84)
        .borderRadius(18)
        .objectFit(ImageFit.Contain)
        .margin({ top: 20, bottom: 10 })
      Text($r('app.string.app_name'))
        .fontSize(26)
        .fontWeight(FontWeight.Bold)
        .fontColor('#182431')
      Text($r('app.string.login_with_ehall'))
        .fontSize(14)
        .fontColor('#99182431')
        .margin({ top: 6, bottom: 32 })

      TextInput({ placeholder: $r('app.string.account_student_id'), text: this.username })
        .width('88%')
        .height(46)
        .fontSize(16)
        .type(InputType.Number)
        .maxLength(20)
        .placeholderColor('#99182431')
        .backgroundColor('#f1f3f5')
        .borderRadius(10)
        .padding({ left: 14, right: 14 })
        .onChange((value: string) => {
          this.username = value;
        })

      TextInput({ placeholder: $r('app.string.password_ehall'), text: this.password })
        .width('88%')
        .height(46)
        .fontSize(16)
        .type(this.passwordVisible ? InputType.Normal : InputType.Password)
        .placeholderColor('#99182431')
        .backgroundColor('#f1f3f5')
        .borderRadius(10)
        .padding({ left: 14, right: 14 })
        .margin({ top: 12 })
        .onChange((value: string) => {
          this.password = value;
        })

      Row() {
        Text('忘记密码')
          .fontSize(14)
          .fontColor('#007DFF')
          .onClick(() => {
            ToastUtil.show('请访问 ids.xidian.edu.cn 找回密码');
          })
        Blank()
        Text('游客模式')
          .fontSize(14)
          .fontColor('#007DFF')
          .onClick(() => {
            PreferenceUtil.putBool('is_guest', true);
            PreferenceUtil.delete('is_logged_in');
            this.finishLogin();
          })
      }
      .width('88%')
      .margin({ top: 12 })

      Button('登 录', { type: ButtonType.Capsule })
        .width('88%')
        .height(46)
        .fontSize(17)
        .fontWeight(FontWeight.Medium)
        .fontColor('#ffffff')
        .backgroundColor('#3f5f90')
        .margin({ top: 36 })
        .enabled(!this.isSubmitting)
        .onClick(() => {
          this.hideKeyboard();
          this.doLogin();
        })

      if (this.isSubmitting) {
        Row() {
          LoadingProgress()
            .width(20)
            .height(20)
            .color('#3f5f90')
          Text(this.statusText.length > 0 ? this.statusText : '正在登录...')
            .fontSize(13)
            .fontColor('#667085')
            .margin({ left: 8 })
        }
        .margin({ top: 16 })
      }

      Text('登录信息仅保存在本设备')
        .fontSize(11)
        .fontColor('#BBBBBB')
        .margin({ top: 28 })
    }
    .width('100%')
    .alignItems(HorizontalAlign.Center)
  }

  build() {
    Stack() {
      Scroll() {
        Column() {
          this.loginForm()
        }
        .width('100%')
      }
      .width('100%')
      .height('100%')
      .backgroundColor('#fefefe')
      .scrollBar(BarState.Off)

      if (this.showCaptcha) {
        Stack({ alignContent: Alignment.Center }) {
          Column()
            .width('100%')
            .height('100%')
            .backgroundColor(0x99000000)

          Column() {
            Row() {
              Text('安全验证')
                .fontSize(16)
                .fontWeight(FontWeight.Bold)
                .fontColor('#182431')
              Blank()
              Text('✕')
                .fontSize(18)
                .fontColor('#999999')
                .onClick(() => {
                  this.toForm();
                })
            }
            .width('100%')
            .margin({ bottom: 14 })

            if (this.isSubmitting) {
              LoadingProgress()
                .width(44)
                .height(44)
                .color('#3f5f90')
                .margin({ top: 56, bottom: 56 })
              Text(this.statusText.length > 0 ? this.statusText : '请稍候...')
                .fontSize(14)
                .fontColor('#667085')
            } else {
              Stack({ alignContent: Alignment.TopStart }) {
                if (this.puzzleBigPm !== null) {
                  Image(this.puzzleBigPm)
                    .width(280)
                    .height(155)
                    .objectFit(ImageFit.Fill)
                } else {
                  Row()
                    .width(280)
                    .height(155)
                    .backgroundColor('#F5F5F5')
                }
                if (this.puzzleSmallPm !== null) {
                  Image(this.puzzleSmallPm)
                    .width(44)
                    .height(155)
                    .objectFit(ImageFit.Fill)
                    .offset({ x: this.sliderLeftPx, y: 0 })
                }
              }
              .width(280)
              .height(155)
              .borderRadius(8)
              .clip(true)
              .backgroundColor('#F0F0F0')

              Stack({ alignContent: Alignment.TopStart }) {
                Row()
                  .width(280)
                  .height(10)
                  .backgroundColor('#E0E0E0')
                  .borderRadius(5)
                Row()
                  .width(Math.min(this.sliderLeftPx + 4, 280))
                  .height(10)
                  .backgroundColor('#3f5f90')
                  .borderRadius(5)
                Row() {
                  Text('→')
                    .fontSize(18)
                    .fontColor('#fefefe')
                    .fontWeight(FontWeight.Bold)
                }
                .width(this.THUMB_SIZE)
                .height(this.THUMB_SIZE)
                .borderRadius(21)
                .backgroundColor('#3f5f90')
                .justifyContent(FlexAlign.Center)
                .shadow({ radius: 6, color: '#00000030', offsetY: 2 })
                .offset({ x: this.thumbOffset(), y: -16 })
              }
              .width(280)
              .height(this.THUMB_SIZE + 10)
              .margin({ top: 33 })
              .hitTestBehavior(HitTestMode.Default)
              .onTouch((event: TouchEvent) => {
                this.handleTouch(event);
              })

              if (this.captchaError.length > 0) {
                Text(this.captchaError)
                  .fontSize(13)
                  .fontColor('#FF6B6B')
                  .margin({ top: 12 })
              }
              Text(this.statusText.length > 0 ? this.statusText : '请按住滑块拖动到合适位置')
                .fontSize(12)
                .fontColor('#999999')
                .margin({ top: 14 })
            }
          }
          .width(320)
          .padding(20)
          .backgroundColor('#ffffff')
          .borderRadius(16)
          .alignItems(HorizontalAlign.Center)
        }
        .width('100%')
        .height('100%')
      }
      if (this.showReAuth) {
        Stack({ alignContent: Alignment.Center }) {
          Column()
            .width('100%')
            .height('100%')
            .backgroundColor(0x99000000)
          this.reAuthDialog()
        }
        .width('100%')
        .height('100%')
      }
    }
    .width('100%')
    .height('100%')
  }
}
