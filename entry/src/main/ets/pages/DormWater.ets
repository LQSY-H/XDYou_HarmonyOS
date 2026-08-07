import { router } from '@kit.ArkUI';
import { image } from '@kit.ImageKit';
import { util } from '@kit.ArkTS';
import { DormWaterService, DormWaterDevice, CaptchaData } from '../services/DormWaterService';
import { PreferenceUtil } from '../common/database/PreferenceUtil';
import { ToastUtil } from '../common/utils/ToastUtil';

/**
 * 宿舍水机页：手机号 + 图形验证码 + 短信验证码登录，设备开关控制。
 */
@Entry
@Component
struct DormWater {
  @State loggedIn: boolean = false;
  @State phone: string = '';
  @State imageCode: string = '';
  @State smsCode: string = '';
  @State captchaPm: image.PixelMap | null = null;
  @State devices: DormWaterDevice[] = [];
  @State loading: boolean = false;
  @State countdown: number = 0;

  private service: DormWaterService = DormWaterService.getInstance();
  private timerId: number = -1;

  aboutToAppear(): void {
    this.loggedIn = this.service.isLoggedIn();
    this.phone = PreferenceUtil.getString('dorm_water_phone');
    if (this.loggedIn) {
      this.loadDevices();
    } else {
      this.loadCaptcha();
    }
  }

  aboutToDisappear(): void {
    if (this.timerId !== -1) {
      clearInterval(this.timerId);
      this.timerId = -1;
    }
  }

  private async loadCaptcha(): Promise<void> {
    try {
      const data: CaptchaData = await this.service.getCaptcha();
      this.captchaPm = await this.base64ToPixelMap(data.imageBase64);
    } catch (e) {
      ToastUtil.show('验证码获取失败');
    }
  }

  private async base64ToPixelMap(base64: string): Promise<image.PixelMap> {
    const helper = new util.Base64Helper();
    const bytes: Uint8Array = helper.decodeSync(base64);
    const buffer: ArrayBuffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
    const source: image.ImageSource = image.createImageSource(buffer);
    const pm: image.PixelMap = await source.createPixelMap();
    return pm;
  }

  private sendSms(): void {
    if (this.phone.length === 0) {
      ToastUtil.show('请输入手机号');
      return;
    }
    if (this.imageCode.length === 0) {
      ToastUtil.show('请输入图形验证码');
      return;
    }
    this.loading = true;
    this.service.sendSmsCode(this.phone, this.imageCode).then((msg: string) => {
      ToastUtil.show(msg);
      PreferenceUtil.putString('dorm_water_phone', this.phone);
      this.countdown = 60;
      this.timerId = setInterval(() => {
        this.countdown--;
        if (this.countdown <= 0 && this.timerId !== -1) {
          clearInterval(this.timerId);
          this.timerId = -1;
        }
      }, 1000);
    }).catch((e: Error) => {
      ToastUtil.show(String(e));
      this.loadCaptcha();
    }).finally(() => {
      this.loading = false;
    });
  }

  private doLogin(): void {
    if (this.smsCode.length === 0) {
      ToastUtil.show('请输入短信验证码');
      return;
    }
    this.loading = true;
    this.service.login(this.phone, this.smsCode).then(() => {
      ToastUtil.show('登录成功');
      this.loggedIn = true;
      this.loadDevices();
    }).catch((e: Error) => {
      ToastUtil.show(String(e));
    }).finally(() => {
      this.loading = false;
    });
  }

  private async loadDevices(): Promise<void> {
    this.loading = true;
    try {
      this.devices = await this.service.getDeviceList();
    } catch (e) {
      ToastUtil.show(String(e));
      this.loggedIn = false;
    }
    this.loading = false;
  }

  private operate(deviceId: string, start: boolean): void {
    if (start) {
      this.service.startWater(deviceId).then(() => {
        ToastUtil.show('已启动接水');
      }).catch((e: Error) => {
        ToastUtil.show(String(e));
      });
    } else {
      this.service.endWater(deviceId).then(() => {
        ToastUtil.show('已停止接水');
      }).catch((e: Error) => {
        ToastUtil.show(String(e));
      });
    }
  }

  private logout(): void {
    this.service.logout();
    this.loggedIn = false;
    this.loadCaptcha();
  }

  @Builder
  loginForm() {
    Column() {
      Text('登录宿舍水机')
        .fontSize(16)
        .fontWeight(FontWeight.Bold)
        .fontColor('#182431')
        .margin({ bottom: 16 })
      TextInput({ placeholder: '请输入手机号', text: this.phone })
        .width('100%')
        .height(44)
        .fontSize(15)
        .type(InputType.Number)
        .backgroundColor('#f1f3f5')
        .borderRadius(8)
        .padding({ left: 12, right: 12 })
        .onChange((value: string) => {
          this.phone = value;
        })
      Row() {
        TextInput({ placeholder: '图形验证码', text: this.imageCode })
          .height(44)
          .fontSize(15)
          .backgroundColor('#f1f3f5')
          .borderRadius(8)
          .padding({ left: 12, right: 12 })
          .layoutWeight(1)
          .onChange((value: string) => {
            this.imageCode = value;
          })
        if (this.captchaPm !== null) {
          Image(this.captchaPm)
            .width(160)
            .height(44)
            .borderRadius(8)
            .margin({ left: 10 })
            .onClick(() => {
              this.loadCaptcha();
            })
        }
      }
      .width('100%')
      .margin({ top: 10 })
      Row() {
        TextInput({ placeholder: '短信验证码', text: this.smsCode })
          .height(44)
          .fontSize(15)
          .type(InputType.Number)
          .backgroundColor('#f1f3f5')
          .borderRadius(8)
          .padding({ left: 12, right: 12 })
          .layoutWeight(1)
          .onChange((value: string) => {
            this.smsCode = value;
          })
        Button(this.countdown > 0 ? this.countdown.toString() + 's' : '发送验证码')
          .height(40)
          .fontSize(13)
          .backgroundColor(this.countdown > 0 ? '#C0C8D4' : '#3f5f90')
          .fontColor('#ffffff')
          .margin({ left: 10 })
          .enabled(this.countdown === 0 && !this.loading)
          .onClick(() => {
            this.sendSms();
          })
      }
      .width('100%')
      .margin({ top: 10 })
      Button('登 录')
        .width('100%')
        .height(44)
        .fontSize(16)
        .backgroundColor('#3f5f90')
        .fontColor('#ffffff')
        .margin({ top: 18 })
        .enabled(!this.loading)
        .onClick(() => {
          this.doLogin();
        })
      Text('验证码登录 · 信息仅保存在本设备')
        .fontSize(11)
        .fontColor('#99A2AF')
        .margin({ top: 14 })
    }
    .width('88%')
    .padding(20)
    .backgroundColor('#ffffff')
    .borderRadius(16)
  }

  @Builder
  deviceCard(device: DormWaterDevice) {
    Row() {
      Image($r('app.media.water'))
        .width(30)
        .height(30)
        .objectFit(ImageFit.Contain)
        .margin({ right: 12 })
      Text(device.name)
        .fontSize(15)
        .fontColor('#182431')
        .layoutWeight(1)
        .maxLines(1)
        .textOverflow({ overflow: TextOverflow.Ellipsis })
      Button('开水')
        .height(32)
        .fontSize(12)
        .backgroundColor('#59a14f')
        .fontColor('#ffffff')
        .margin({ right: 8 })
        .onClick(() => {
          this.operate(device.id, true);
        })
      Button('停水')
        .height(32)
        .fontSize(12)
        .backgroundColor('#e15759')
        .fontColor('#ffffff')
        .onClick(() => {
          this.operate(device.id, false);
        })
    }
    .width('100%')
    .height(64)
    .padding({ left: 14, right: 14 })
    .backgroundColor('#f7f7ff')
    .borderRadius(12)
  }

  build() {
    Column() {
      Row() {
        Image($r('app.media.back'))
          .width(22)
          .height(22)
          .objectFit(ImageFit.Contain)
          .onClick(() => {
            router.back();
          })
        Text('宿舍水机')
          .fontSize(17)
          .fontWeight(FontWeight.Medium)
          .fontColor('#182431')
          .margin({ left: 12 })
        Blank()
        if (this.loggedIn) {
          Text('退出登录')
            .fontSize(13)
            .fontColor('#e15759')
            .margin({ right: 14 })
            .onClick(() => {
              this.logout();
            })
        }
      }
      .width('100%')
      .height(48)
      .padding({ left: 14, right: 0 })
      .backgroundColor('#ffffff')

      if (!this.loggedIn) {
        Column() {
          this.loginForm()
        }
        .width('100%')
        .layoutWeight(1)
        .padding({ top: 24 })
        .alignItems(HorizontalAlign.Center)
      } else if (this.loading) {
        Column() {
          LoadingProgress()
            .width(36)
            .height(36)
            .color('#3f5f90')
          Text('正在加载设备...')
            .fontSize(13)
            .fontColor('#667085')
            .margin({ top: 10 })
        }
        .width('100%')
        .layoutWeight(1)
        .justifyContent(FlexAlign.Center)
      } else {
        Column() {
          Text('我的设备（' + this.devices.length.toString() + '）')
            .fontSize(14)
            .fontWeight(FontWeight.Bold)
            .fontColor('#3f5f90')
            .margin({ left: 16, top: 12, bottom: 8 })
          if (this.devices.length === 0) {
            Text('暂无收藏设备，请到 app 中添加')
              .fontSize(13)
              .fontColor('#667085')
              .margin({ top: 40 })
          } else {
            List() {
              ForEach(this.devices, (device: DormWaterDevice) => {
                ListItem() {
                  this.deviceCard(device)
                }
                .margin({ left: 12, right: 12, bottom: 8 })
              }, (device: DormWaterDevice) => device.id)
            }
            .width('100%')
            .layoutWeight(1)
            .scrollBar(BarState.Off)
          }
        }
        .width('100%')
        .layoutWeight(1)
      }
    }
    .width('100%')
    .height('100%')
    .backgroundColor('#fefefe')
  }
}
