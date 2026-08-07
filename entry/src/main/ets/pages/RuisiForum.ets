import { router } from '@kit.ArkUI';
import { image } from '@kit.ImageKit';
import { RuisiApiService } from '../services/RuisiApiService';
import { RuisiService } from '../services/RuisiService';
import { LoginPageInfo, TopicListResult, Topic, LoginResult } from '../services/RuisiModels';
import { RuisiTopicList } from '../components/RuisiTopicList';
import { ToastUtil } from '../common/utils/ToastUtil';

class RuisiTab {
  title: string = '';
  loadPage: (page: number) => Promise<TopicListResult> =
    (page: number): Promise<TopicListResult> => Promise.resolve(new TopicListResult());

  constructor(title: string, loadPage: (page: number) => Promise<TopicListResult>) {
    this.title = title;
    this.loadPage = loadPage;
  }
}

function wrapTopicList(fetch: (page: number) => Promise<Topic[]>): (page: number) => Promise<TopicListResult> {
  return (page: number): Promise<TopicListResult> => {
    return fetch(page).then((list: Topic[]) => {
      const r: TopicListResult = new TopicListResult();
      r.topics = list;
      r.totalPages = 1;
      return r;
    });
  };
}

/**
 * 睿思论坛入口（对标 Flutter RuisiApp）：
 * 未登录 → 登录表单（含验证码）；已登录 → 首页（最新发表/回复 + 常用版块）。
 */
@Component
export default struct RuisiForum {
  @State checking: boolean = true;
  @State isLoggedIn: boolean = false;

  // 登录表单状态
  @State username: string = '';
  @State password: string = '';
  @State needCaptcha: boolean = false;
  @State captchaHash: string = '';
  @State captchaPm: image.PixelMap | null = null;
  @State captchaText: string = '';
  @State loginLoading: boolean = false;
  @State errorMsg: string = '';
  @State currentTab: number = 0;

  private formhash: string = '';
  private loginhash: string = '';

  private tabs: RuisiTab[] = [
    new RuisiTab('最新发表', wrapTopicList((p: number) => RuisiApiService.getInstance().getNewThreads(p))),
    new RuisiTab('最新回复', wrapTopicList((p: number) => RuisiApiService.getInstance().getNewReplies(p))),
    new RuisiTab('灌水', (p: number) => RuisiApiService.getInstance().getTopicList(72, p)),
    new RuisiTab('摄影', (p: number) => RuisiApiService.getInstance().getTopicList(561, p)),
    new RuisiTab('二手交易', (p: number) => RuisiApiService.getInstance().getTopicList(110, p)),
    new RuisiTab('就业信息', (p: number) => RuisiApiService.getInstance().getTopicList(553, p)),
    new RuisiTab('失物招领', (p: number) => RuisiApiService.getInstance().getTopicList(142, p))
  ];

  aboutToAppear(): void {
    this.checkLogin();
  }

  private async checkLogin(): Promise<void> {
    this.checking = true;
    try {
      const api: RuisiApiService = RuisiApiService.getInstance();
      const logged: boolean = await api.checkAndAutoLogin();
      this.isLoggedIn = logged;
      if (!logged) {
        this.username = RuisiService.getInstance().getUsername();
        this.prepareCaptcha();
      }
    } catch (e) {
      this.isLoggedIn = false;
      this.errorMsg = '检查登录状态失败';
      this.prepareCaptcha();
    }
    this.checking = false;
  }

  private async prepareCaptcha(): Promise<void> {
    try {
      const info: LoginPageInfo = await RuisiApiService.getInstance().getLoginPageInfo();
      this.formhash = info.formhash;
      this.loginhash = info.loginhash;
      this.captchaHash = info.seccodehash;
      this.needCaptcha = info.seccodehash.length > 0;
      if (this.needCaptcha) {
        await this.loadCaptchaImage();
      }
    } catch (e) {
      this.errorMsg = '验证码加载失败';
    }
  }

  private async loadCaptchaImage(): Promise<void> {
    try {
      const buf: ArrayBuffer | null = await RuisiApiService.getInstance().getCaptchaImage(this.captchaHash);
      if (buf === null) {
        this.errorMsg = '验证码加载失败';
        return;
      }
      const source: image.ImageSource = image.createImageSource(buf);
      this.captchaPm = await source.createPixelMap();
    } catch (e) {
      this.errorMsg = '验证码加载失败';
    }
  }

  private async refreshCaptcha(): Promise<void> {
    this.captchaText = '';
    await this.prepareCaptcha();
  }

  private async doLogin(): Promise<void> {
    this.errorMsg = '';
    if (this.username.length === 0) {
      this.errorMsg = '请输入用户名';
      return;
    }
    if (this.password.length === 0) {
      this.errorMsg = '请输入密码';
      return;
    }
    if (this.needCaptcha && this.captchaText.length === 0) {
      this.errorMsg = '请输入验证码';
      return;
    }
    this.loginLoading = true;
    try {
      const result: LoginResult = await RuisiApiService.getInstance().login(
        this.username,
        this.password,
        this.formhash,
        this.loginhash,
        this.needCaptcha ? this.captchaText : undefined,
        this.needCaptcha ? this.captchaHash : undefined
      );
      if (result.success) {
        const svc: RuisiService = RuisiService.getInstance();
        await svc.setLoggedIn(true);
        await svc.setUsername(this.username);
        await svc.setPassword(this.password);
        ToastUtil.show('登录成功');
        this.isLoggedIn = true;
      } else {
        this.errorMsg = result.message;
        if (this.needCaptcha) {
          this.captchaText = '';
          await this.refreshCaptcha();
        }
      }
    } catch (e) {
      this.errorMsg = '登录失败: ' + String(e);
    }
    this.loginLoading = false;
  }

  private async logout(): Promise<void> {
    await RuisiService.getInstance().setLoggedIn(false);
    this.isLoggedIn = false;
    this.captchaText = '';
    this.prepareCaptcha();
  }

  @Builder
  loginForm() {
    Scroll() {
      Column() {
        Text('💬')
          .fontSize(52)
          .margin({ top: 40, bottom: 20 })
        Text('登录睿思论坛')
          .fontSize(20)
          .fontWeight(FontWeight.Bold)
          .fontColor('#182431')
          .margin({ bottom: 24 })

        TextInput({ placeholder: '用户名', text: this.username })
          .width('86%')
          .height(46)
          .fontSize(16)
          .backgroundColor('#ffffff')
          .borderRadius(10)
          .padding({ left: 14, right: 14 })
          .border({ width: 1, color: '#E3E6EB' })
          .onChange((value: string) => {
            this.username = value;
          })

        TextInput({ placeholder: '密码', text: this.password })
          .width('86%')
          .height(46)
          .fontSize(16)
          .type(InputType.Password)
          .backgroundColor('#ffffff')
          .borderRadius(10)
          .padding({ left: 14, right: 14 })
          .border({ width: 1, color: '#E3E6EB' })
          .margin({ top: 12 })
          .onChange((value: string) => {
            this.password = value;
          })

        if (this.needCaptcha) {
          Row() {
            TextInput({ placeholder: '验证码', text: this.captchaText })
              .height(44)
              .fontSize(15)
              .backgroundColor('#ffffff')
              .borderRadius(10)
              .padding({ left: 12, right: 12 })
              .border({ width: 1, color: '#E3E6EB' })
              .layoutWeight(1)
              .onChange((value: string) => {
                this.captchaText = value;
              })
            if (this.captchaPm !== null) {
              Image(this.captchaPm)
                .width(110)
                .height(44)
                .borderRadius(8)
                .margin({ left: 10 })
                .onClick(() => {
                  this.refreshCaptcha();
                })
            }
          }
          .width('86%')
          .margin({ top: 12 })
        }

        if (this.errorMsg.length > 0) {
          Text(this.errorMsg)
            .fontSize(13)
            .fontColor('#e15759')
            .margin({ top: 10 })
        }

        Button('登 录')
          .width('86%')
          .height(44)
          .fontSize(16)
          .backgroundColor('#3f5f90')
          .fontColor('#ffffff')
          .margin({ top: 22 })
          .enabled(!this.loginLoading)
          .onClick(() => {
            this.doLogin();
          })

        Text('睿思账号与统一认证账号相互独立')
          .fontSize(11)
          .fontColor('#99A2AF')
          .margin({ top: 14, bottom: 30 })
      }
      .width('100%')
      .alignItems(HorizontalAlign.Center)
    }
    .width('100%')
    .height('100%')
    .scrollBar(BarState.Off)
  }

  @Builder
  homeContent() {
    Column() {
      Row() {
        Text('睿思论坛')
          .fontSize(20)
          .fontWeight(FontWeight.Bold)
          .fontColor('#182431')
          .margin({ left: 20 })
        Blank()
        Text('搜索')
          .fontSize(14)
          .fontColor('#3f5f90')
          .margin({ right: 14 })
          .onClick(() => {
            router.pushUrl({ url: 'pages/RuisiSearch' });
          })
        Text('版块')
          .fontSize(14)
          .fontColor('#3f5f90')
          .margin({ right: 14 })
          .onClick(() => {
            router.pushUrl({ url: 'pages/RuisiForumList' });
          })
        Text('退出')
          .fontSize(14)
          .fontColor('#e15759')
          .margin({ right: 14 })
          .onClick(() => {
            this.logout();
          })
      }
      .width('100%')
      .height(52)
      .backgroundColor('#ffffff')
      .shadow({ radius: 3, color: '#0A000000', offsetY: 1 })

      // 横向标签（避免与底部 Tab 嵌套冲突）
      Scroll() {
        Row() {
          ForEach(this.tabs, (item: RuisiTab, index: number) => {
            Text(item.title)
              .fontSize(14)
              .fontColor(this.currentTab === index ? '#ffffff' : '#182431')
              .fontWeight(this.currentTab === index ? FontWeight.Medium : FontWeight.Normal)
              .padding({ left: 13, right: 13, top: 7, bottom: 7 })
              .backgroundColor(this.currentTab === index ? '#3f5f90' : '#f7f7ff')
              .borderRadius(14)
              .margin({ right: 6 })
              .onClick(() => {
                this.currentTab = index;
              })
          }, (item: RuisiTab) => item.title)
        }
        .padding({ left: 12, right: 12, top: 8, bottom: 8 })
      }
      .scrollable(ScrollDirection.Horizontal)
      .scrollBar(BarState.Off)
      .width('100%')
      .backgroundColor('#fefefe')

      // 当前标签对应的主题列表
      if (this.currentTab === 0) {
        RuisiTopicList({ loadPage: this.tabs[0].loadPage })
      } else if (this.currentTab === 1) {
        RuisiTopicList({ loadPage: this.tabs[1].loadPage })
      } else if (this.currentTab === 2) {
        RuisiTopicList({ loadPage: this.tabs[2].loadPage })
      } else if (this.currentTab === 3) {
        RuisiTopicList({ loadPage: this.tabs[3].loadPage })
      } else if (this.currentTab === 4) {
        RuisiTopicList({ loadPage: this.tabs[4].loadPage })
      } else if (this.currentTab === 5) {
        RuisiTopicList({ loadPage: this.tabs[5].loadPage })
      } else {
        RuisiTopicList({ loadPage: this.tabs[6].loadPage })
      }
    }
    .width('100%')
    .height('100%')
  }

  build() {
    Column() {
      if (this.checking) {
        Column() {
          LoadingProgress()
            .width(36)
            .height(36)
            .color('#3f5f90')
          Text('正在检查登录状态...')
            .fontSize(13)
            .fontColor('#667085')
            .margin({ top: 10 })
        }
        .width('100%')
        .layoutWeight(1)
        .justifyContent(FlexAlign.Center)
      } else if (this.isLoggedIn) {
        this.homeContent()
      } else {
        this.loginForm()
      }
    }
    .width('100%')
    .height('100%')
    .backgroundColor('#fefefe')
  }
}
