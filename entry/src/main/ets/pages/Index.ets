import { router } from '@kit.ArkUI';
import { PreferenceUtil } from '../common/database/PreferenceUtil';
import { hilog } from '@kit.PerformanceAnalysisKit';

/**
 * 应用入口页：根据本地登录状态决定进入登录页还是主页。
 * 登录态由登录页写入（is_logged_in + ids_account + login_password）。
 */
@Entry
@Component
struct Index {
  aboutToAppear(): void {
    this.route();
  }

  private async route(): Promise<void> {
    // 等待偏好存储初始化完成（EntryAbility 异步 init），避免误判登录态
    let tries: number = 0;
    while (!PreferenceUtil.isInitialized() && tries < 20) {
      await new Promise<void>((resolve) => setTimeout(resolve, 100));
      tries++;
    }
    if (!PreferenceUtil.isInitialized()) {
      try {
        await PreferenceUtil.init(getContext(this));
      } catch (e) {
      }
    }
    const loggedIn: boolean = PreferenceUtil.getBool('is_logged_in', false) ||
      PreferenceUtil.getBool('is_guest', false);
    hilog.info(0x0000, 'Index', 'route decision loggedIn=%{public}s', loggedIn.toString());
    try {
      if (loggedIn) {
        await this.getUIContext().getRouter().replaceUrl({ url: 'pages/MainTabs' });
      } else {
        await this.getUIContext().getRouter().replaceUrl({ url: 'pages/Login' });
      }
    } catch (e) {
      hilog.error(0x0000, 'Index', 'route failed: %{public}s', JSON.stringify(e));
      router.replaceUrl({ url: loggedIn ? 'pages/MainTabs' : 'pages/Login' });
    }
  }

  build() {
    Column() {
      Image($r('app.media.logo'))
        .width(84)
        .height(84)
        .borderRadius(18)
        .objectFit(ImageFit.Contain)
      Text($r('app.string.app_name'))
        .fontSize(26)
        .fontWeight(FontWeight.Bold)
        .fontColor('#3f5f90')
        .margin({ top: 14 })
      LoadingProgress()
        .width(36)
        .height(36)
        .color('#3f5f90')
        .margin({ top: 24 })
    }
    .width('100%')
    .height('100%')
    .justifyContent(FlexAlign.Center)
    .backgroundColor('#fefefe')
  }
}
