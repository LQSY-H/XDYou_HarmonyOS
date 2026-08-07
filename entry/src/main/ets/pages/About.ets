import { router } from '@kit.ArkUI';
import { common } from '@kit.AbilityKit';
import { VersionService } from '../services/VersionService';
import { ToastUtil } from '../common/utils/ToastUtil';

/**
 * 关于页：应用信息、协议链接与检查更新。
 */
@Entry
@Component
struct About {
  @State version: string = '';

  aboutToAppear(): void {
    VersionService.getCurrentVersion().then((v: string) => {
      this.version = v;
    }).catch(() => {
      this.version = '1.0.0';
    });
  }

  private openLink(url: string): void {
    try {
      const ctx = this.getUIContext().getHostContext() as common.UIAbilityContext;
      if (ctx) {
        ctx.openLink(url);
      }
    } catch (e) {
      ToastUtil.show('无法打开链接');
    }
  }

  @Builder
  linkRow(title: string, subtitle: string, url: string) {
    Row() {
      Text(title)
        .fontSize(15)
        .fontColor('#182431')
        .layoutWeight(1)
      Text(subtitle)
        .fontSize(12)
        .fontColor('#667085')
        .margin({ right: 8 })
      Text('›')
        .fontSize(20)
        .fontColor('#CCCCCC')
    }
    .width('100%')
    .height(50)
    .padding({ left: 16, right: 16 })
    .backgroundColor('#f7f7ff')
    .onClick(() => {
      this.openLink(url);
    })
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
        Text('关于软件')
          .fontSize(17)
          .fontWeight(FontWeight.Medium)
          .fontColor('#182431')
          .margin({ left: 12 })
      }
      .width('100%')
      .height(48)
      .padding({ left: 14, right: 14 })
      .backgroundColor('#ffffff')

      Scroll() {
        Column() {
          Column() {
            Image($r('app.media.logo'))
              .width(72)
              .height(72)
              .borderRadius(16)
              .objectFit(ImageFit.Contain)
              .margin({ top: 30 })
            Text('XDYou')
              .fontSize(22)
              .fontWeight(FontWeight.Bold)
              .fontColor('#182431')
              .margin({ top: 10 })
            Text('版本 ' + this.version)
              .fontSize(13)
              .fontColor('#667085')
              .margin({ top: 4 })
            Text('西电校园助手 · HarmonyOS 原生版')
              .fontSize(12)
              .fontColor('#99A2AF')
              .margin({ top: 18, bottom: 24 })
          }
          .width('100%')
          .alignItems(HorizontalAlign.Center)

          Column() {
            this.linkRow('用户协议', '在线查看', 'https://github.com/')
            Divider().color('#E8E8E8').strokeWidth(0.5).margin({ left: 16, right: 16 })
            this.linkRow('隐私政策', '在线查看', 'https://github.com/')
            Divider().color('#E8E8E8').strokeWidth(0.5).margin({ left: 16, right: 16 })
            this.linkRow('检查更新', this.version, '')
          }
          .borderRadius(14)
          .clip(true)
          .margin({ left: 12, right: 12 })

          Text('代码移植自 Flutter 版 XDYou（Traintime PDA）\nMPL-2.0 开源协议')
            .fontSize(12)
            .fontColor('#99A2AF')
            .textAlign(TextAlign.Center)
            .margin({ top: 24 })
        }
        .width('100%')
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
