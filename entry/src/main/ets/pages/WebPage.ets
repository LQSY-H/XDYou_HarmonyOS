import { router } from '@kit.ArkUI';
import { webview } from '@kit.ArkWeb';

/**
 * 通用 WebView 页面：接收 url 与 title 参数。
 */
@Entry
@Component
struct WebPage {
  controller: webview.WebviewController = new webview.WebviewController();
  @State url: string = '';
  @State title: string = '';

  aboutToAppear(): void {
    const params = router.getParams() as Record<string, Object>;
    if (params) {
      this.url = (params['url'] as string) || '';
      this.title = (params['title'] as string) || '';
    }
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
        Text(this.title.length > 0 ? this.title : 'XDYou')
          .fontSize(17)
          .fontWeight(FontWeight.Medium)
          .fontColor('#182431')
          .margin({ left: 12 })
      }
      .width('100%')
      .height(48)
      .padding({ left: 14, right: 14 })
      .backgroundColor('#ffffff')

      if (this.url.length > 0) {
        Web({ src: this.url, controller: this.controller })
          .width('100%')
          .layoutWeight(1)
          .javaScriptAccess(true)
          .domStorageAccess(true)
      }
    }
    .width('100%')
    .height('100%')
    .backgroundColor('#fefefe')
  }
}
