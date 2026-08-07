import { router } from '@kit.ArkUI';
import { CasLoginService } from '../services/CasLoginService';

class ToolEntry {
  title: string = '';
  description: string = '';
  icon: Resource = $r('app.media.otherfunctions');
  url: string = '';

  constructor(title: string, description: string, icon: Resource, url: string) {
    this.title = title;
    this.description = description;
    this.icon = icon;
    this.url = url;
  }
}

/**
 * 工具箱：常用校园服务网页入口（复用统一认证会话，WebView 打开）。
 */
@Component
export default struct Toolbox {
  private entries: ToolEntry[] = [
    new ToolEntry('缴费平台', '线上一键缴纳水电费用',
      $r('app.media.electricitybillinquiry'),
      'https://xxcapp.xidian.edu.cn/uc/api/oauth/index?redirect=https://ignypt.xidian.edu.cn/revenueH5/login?opcode=MPAY&appid=200260318155520600&state=1231231231'),
    new ToolEntry('订水系统', '再忙也不要忘记喝水呦',
      $r('app.media.water'),
      'https://order.xidian.edu.cn/mobile/thirdoauth/oauth2Xidian/1'),
    new ToolEntry('后勤报修', '足不出户提交报修',
      $r('app.media.document'),
      'https://ids.xidian.edu.cn/authserver/login?service=https%3A%2F%2Fids.xidian.edu.cn%2Fauthserver%2Foauth2.0%2FcallbackAuthorize%3Fclient_id%3D869608421533880320%26redirect_uri%3Dhttp%253A%252F%252Frepair.xidian.edu.cn%252Fappsys%252FxidianCasLogin%252FoauthLogin%26response_type%3Dcode%26state%3Dhome%26client_name%3DCasOAuthClient'),
    new ToolEntry('座位预约', '图书馆自习室在线预约',
      $r('app.media.availableclassrooms'),
      'http://libspace.xidian.edu.cn'),
    new ToolEntry('校园网', '校园网状态与自助服务',
      $r('app.media.networkusage'),
      'https://zfw.xidian.edu.cn'),
    new ToolEntry('物理实验助手', '实验数据处理小工具',
      $r('app.media.physicsexperiment'),
      'https://experiment-helper.wizzstudio.com/#/'),
    new ToolEntry('睿思导航', '补充其他校园功能',
      $r('app.media.otherfunctions'),
      'https://nav.xdruisi.cn/')
  ];

  private openWeb(url: string): void {
    // 先把登录 cookie 同步进 WebView，保证校内服务免登录
    CasLoginService.getInstance().syncCookiesToWebView().then(() => {
      router.pushUrl({
        url: 'pages/WebPage',
        params: { url: url, title: '' }
      });
    }).catch(() => {
      router.pushUrl({
        url: 'pages/WebPage',
        params: { url: url, title: '' }
      });
    });
  }

  build() {
    Column() {
      Row() {
        Text('工具箱')
          .fontSize(20)
          .fontWeight(FontWeight.Bold)
          .fontColor('#182431')
      }
      .width('100%')
      .padding({ left: 20, right: 20, top: 14, bottom: 10 })
      .backgroundColor('#fefefe')

      List() {
        ForEach(this.entries, (item: ToolEntry) => {
          ListItem() {
            Row() {
              Image(item.icon)
                .width(30)
                .height(30)
                .objectFit(ImageFit.Contain)
                .margin({ left: 14, right: 14 })
              Column() {
                Text(item.title)
                  .fontSize(16)
                  .fontColor('#182431')
                Text(item.description)
                  .fontSize(12)
                  .fontColor('#667085')
                  .margin({ top: 3 })
              }
              .alignItems(HorizontalAlign.Start)
              .layoutWeight(1)
              Text('›')
                .fontSize(22)
                .fontColor('#CCCCCC')
                .margin({ right: 14 })
            }
            .width('100%')
            .height(68)
            .backgroundColor('#f7f7ff')
            .borderRadius(14)
            .onClick(() => {
              this.openWeb(item.url);
            })
          }
          .margin({ left: 12, right: 12, top: 6 })
        }, (item: ToolEntry) => item.url)
      }
      .width('100%')
      .layoutWeight(1)
      .scrollBar(BarState.Off)
    }
    .width('100%')
    .height('100%')
    .backgroundColor('#fefefe')
  }
}
