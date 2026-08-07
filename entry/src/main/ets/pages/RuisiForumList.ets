import { router } from '@kit.ArkUI';
import { RuisiApiService } from '../services/RuisiApiService';
import { Forum, ForumGroup } from '../services/RuisiModels';
import { ToastUtil } from '../common/utils/ToastUtil';

/**
 * 睿思论坛：全部版块列表。
 */
@Entry
@Component
struct RuisiForumList {
  @State groups: ForumGroup[] = [];
  @State loading: boolean = true;
  @State errorText: string = '';

  aboutToAppear(): void {
    this.loadData();
  }

  private async loadData(): Promise<void> {
    this.loading = true;
    this.errorText = '';
    try {
      this.groups = await RuisiApiService.getInstance().getForumList();
      if (this.groups.length === 0) {
        this.errorText = '未获取到版块数据';
      }
    } catch (e) {
      this.errorText = '加载失败，请检查网络或稍后重试';
    }
    this.loading = false;
  }

  @Builder
  forumRow(forum: Forum) {
    Row() {
      Column() {
        Text(forum.name)
          .fontSize(15)
          .fontWeight(FontWeight.Medium)
          .fontColor('#182431')
        Text(forum.description.length > 0 ? forum.description : '主题 ' + forum.threads.toString())
          .fontSize(12)
          .fontColor('#667085')
          .maxLines(1)
          .textOverflow({ overflow: TextOverflow.Ellipsis })
          .margin({ top: 3 })
      }
      .alignItems(HorizontalAlign.Start)
      .layoutWeight(1)
      Text(forum.threads.toString())
        .fontSize(12)
        .fontColor('#99A2AF')
        .margin({ right: 8 })
      Text('›')
        .fontSize(20)
        .fontColor('#CCCCCC')
    }
    .width('100%')
    .height(62)
    .padding({ left: 14, right: 14 })
    .backgroundColor('#f7f7ff')
    .borderRadius(12)
    .border({ width: 1, color: '#E3E6EB' })
    .onClick(() => {
      router.pushUrl({
        url: 'pages/RuisiTopics',
        params: { fid: forum.fid, name: forum.name }
      });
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
        Text('全部版块')
          .fontSize(17)
          .fontWeight(FontWeight.Medium)
          .fontColor('#182431')
          .margin({ left: 12 })
        Blank()
        Image($r('app.media.refresh'))
          .width(22)
          .height(22)
          .objectFit(ImageFit.Contain)
          .margin({ right: 14 })
          .onClick(() => {
            this.loadData();
            ToastUtil.show('正在刷新...');
          })
      }
      .width('100%')
      .height(48)
      .padding({ left: 14, right: 0 })
      .backgroundColor('#ffffff')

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
      } else if (this.errorText.length > 0) {
        Column() {
          Text(this.errorText)
            .fontSize(14)
            .fontColor('#667085')
          Button('重新加载')
            .fontSize(14)
            .height(36)
            .backgroundColor('#3f5f90')
            .fontColor('#ffffff')
            .margin({ top: 14 })
            .onClick(() => {
              this.loadData();
            })
        }
        .width('100%')
        .layoutWeight(1)
        .justifyContent(FlexAlign.Center)
      } else {
        Scroll() {
          Column() {
            ForEach(this.groups, (group: ForumGroup) => {
              Text(group.title)
                .fontSize(14)
                .fontWeight(FontWeight.Bold)
                .fontColor('#3f5f90')
                .margin({ left: 16, top: 14, bottom: 6 })
              ForEach(group.forums, (forum: Forum) => {
                Column() {
                  this.forumRow(forum)
                }
                .margin({ left: 12, right: 12, bottom: 8 })
              }, (forum: Forum) => forum.fid.toString())
            }, (group: ForumGroup) => group.title)
            Blank().height(20)
          }
          .width('100%')
        }
        .width('100%')
        .layoutWeight(1)
        .scrollBar(BarState.Off)
      }
    }
    .width('100%')
    .height('100%')
    .backgroundColor('#fefefe')
  }
}
