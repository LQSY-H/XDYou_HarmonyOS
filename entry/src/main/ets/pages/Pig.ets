import { common } from '@kit.AbilityKit';
import { PighubSession, PigHubImage } from '../services/PighubSession';

/**
 * 猪图鉴赏（对标 Flutter PigPage）：
 * 拉取一批猪图，随机展示一张，可换一张 / 打开原图。
 */
@Component
export default struct Pig {
  @State images: PigHubImage[] = [];
  @State index: number = 0;
  @State loading: boolean = true;
  @State errorText: string = '';

  aboutToAppear(): void {
    this.loadData();
  }

  private async loadData(): Promise<void> {
    this.loading = true;
    this.errorText = '';
    try {
      this.images = await PighubSession.getInstance().getPigImages();
      if (this.images.length === 0) {
        this.errorText = '暂时没有猪图';
      } else {
        this.index = Math.floor(Math.random() * this.images.length);
      }
    } catch (e) {
      this.errorText = String(e);
    }
    this.loading = false;
  }

  private changePig(): void {
    if (this.images.length > 1) {
      let next: number = this.index;
      while (next === this.index) {
        next = Math.floor(Math.random() * this.images.length);
      }
      this.index = next;
    }
  }

  private savePig(): void {
    if (this.images.length === 0) {
      return;
    }
    try {
      const ctx = this.getUIContext().getHostContext() as common.UIAbilityContext;
      if (ctx) {
        ctx.openLink(this.images[this.index].url);
      }
    } catch (e) {
    }
  }

  build() {
    Column() {
      Row() {
        Text('猪图鉴赏')
          .fontSize(20)
          .fontWeight(FontWeight.Bold)
          .fontColor('#182431')
          .margin({ left: 20 })
        Blank()
        Image($r('app.media.refresh'))
          .width(24)
          .height(24)
          .objectFit(ImageFit.Contain)
          .margin({ right: 18 })
          .onClick(() => {
            this.loadData();
          })
      }
      .width('100%')
      .height(52)
      .backgroundColor('#fefefe')
      .shadow({ radius: 3, color: '#0A000000', offsetY: 1 })

      if (this.loading) {
        Column() {
          LoadingProgress()
            .width(36)
            .height(36)
            .color('#3f5f90')
        }
        .width('100%')
        .layoutWeight(1)
        .justifyContent(FlexAlign.Center)
      } else if (this.errorText.length > 0 || this.images.length === 0) {
        Column() {
          Text('本程序将开发一个新主页，目前先用猪图秀占位，玩得愉快')
            .fontSize(13)
            .fontColor('#667085')
            .textAlign(TextAlign.Center)
          Image($r('app.media.picture'))
            .width(48)
            .height(48)
            .objectFit(ImageFit.Contain)
            .margin({ top: 12 })
          Text('Failed to fetch a pig :(')
            .fontSize(13)
            .fontColor('#667085')
            .textAlign(TextAlign.Center)
            .margin({ top: 12 })
          Button('Try Again')
            .fontSize(14)
            .height(40)
            .backgroundColor('#3f5f90')
            .fontColor('#ffffff')
            .margin({ top: 16 })
            .onClick(() => {
              this.loadData();
            })
        }
        .width('100%')
        .layoutWeight(1)
        .justifyContent(FlexAlign.Center)
        .padding({ left: 24, right: 24 })
      } else {
        Column() {
          Text('本程序将开发一个新主页，目前先用猪图秀占位，玩得愉快')
            .fontSize(13)
            .fontColor('#667085')
            .textAlign(TextAlign.Center)
            .margin({ top: 16 })

          Column() {
            Image(this.images[this.index].url)
              .width('100%')
              .height('100%')
              .objectFit(ImageFit.Contain)
          }
          .width('80%')
          .aspectRatio(1)
          .clip(true)
          .borderRadius(12)
          .margin({ top: 16 })

          Text(this.images[this.index].title.length > 0 ? this.images[this.index].title : '无标题')
            .fontSize(16)
            .fontWeight(FontWeight.Medium)
            .fontColor('#182431')
            .textAlign(TextAlign.Center)
            .margin({ top: 8, left: 24, right: 24 })

          Button('Change A Pig')
            .fontSize(14)
            .height(42)
            .backgroundColor('#fefefe')
            .fontColor('#3f5f90')
            .border({ width: 1, color: '#3f5f90' })
            .margin({ top: 24 })
            .onClick(() => {
              this.changePig();
            })

          Button('Save this Pig')
            .fontSize(14)
            .height(42)
            .backgroundColor('#fefefe')
            .fontColor('#3f5f90')
            .border({ width: 1, color: '#3f5f90' })
            .margin({ top: 12 })
            .onClick(() => {
              this.savePig();
            })

          Blank().height(20)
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
