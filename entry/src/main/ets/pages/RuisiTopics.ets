import { router } from '@kit.ArkUI';
import { RuisiApiService } from '../services/RuisiApiService';
import { Topic } from '../services/RuisiModels';
import { ToastUtil } from '../common/utils/ToastUtil';

/**
 * 睿思论坛：板块主题列表（支持加载更多）。
 */
@Entry
@Component
struct RuisiTopics {
  @State fid: number = 0;
  @State forumName: string = '';
  @State topics: Topic[] = [];
  @State loading: boolean = true;
  @State loadingMore: boolean = false;
  @State errorText: string = '';
  @State page: number = 1;
  @State totalPages: number = 1;

  aboutToAppear(): void {
    const params = router.getParams() as Record<string, Object>;
    if (params) {
      this.fid = (params['fid'] as number) || 0;
      this.forumName = (params['name'] as string) || '论坛';
    }
    this.loadData(true);
  }

  private async loadData(refresh: boolean): Promise<void> {
    if (refresh) {
      this.loading = true;
      this.errorText = '';
      this.page = 1;
    } else {
      this.loadingMore = true;
    }
    try {
      const result = await RuisiApiService.getInstance().getTopicList(this.fid, this.page);
      this.totalPages = result.totalPages;
      if (refresh) {
        this.topics = result.topics;
      } else {
        this.topics = this.topics.concat(result.topics);
      }
      if (this.topics.length === 0) {
        this.errorText = '该板块暂无主题';
      }
    } catch (e) {
      this.errorText = '加载失败，请检查网络或稍后重试';
    }
    this.loading = false;
    this.loadingMore = false;
  }

  private loadMore(): void {
    if (this.page < this.totalPages && !this.loadingMore && !this.loading) {
      this.page++;
      this.loadData(false);
    }
  }

  @Builder
  topicRow(topic: Topic) {
    Column() {
      Row() {
        if (topic.isStick) {
          Text('顶')
            .fontSize(10)
            .fontColor('#ffffff')
            .backgroundColor('#e15759')
            .padding({ left: 5, right: 5, top: 1, bottom: 1 })
            .borderRadius(4)
            .margin({ right: 6 })
        }
        Text(topic.title)
          .fontSize(15)
          .fontWeight(topic.isStick ? FontWeight.Medium : FontWeight.Normal)
          .fontColor('#182431')
          .layoutWeight(1)
          .maxLines(2)
          .textOverflow({ overflow: TextOverflow.Ellipsis })
      }
      .width('100%')
      Row() {
        Text(topic.author)
          .fontSize(12)
          .fontColor('#667085')
        Blank()
        Text('回 ' + topic.replies.toString() + ' · 看 ' + topic.views.toString())
          .fontSize(12)
          .fontColor('#99A2AF')
        Text(' · ' + topic.lastReplyTime)
          .fontSize(12)
          .fontColor('#99A2AF')
          .margin({ left: 6 })
      }
      .width('100%')
      .margin({ top: 6 })
    }
    .alignItems(HorizontalAlign.Start)
    .width('100%')
    .padding(14)
    .backgroundColor('#f7f7ff')
    .borderRadius(12)
    .onClick(() => {
      router.pushUrl({
        url: 'pages/RuisiDetail',
        params: { tid: topic.tid, title: topic.title }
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
        Text(this.forumName)
          .fontSize(17)
          .fontWeight(FontWeight.Medium)
          .fontColor('#182431')
          .margin({ left: 12 })
          .maxLines(1)
          .textOverflow({ overflow: TextOverflow.Ellipsis })
        Blank()
        Image($r('app.media.refresh'))
          .width(22)
          .height(22)
          .objectFit(ImageFit.Contain)
          .margin({ right: 14 })
          .onClick(() => {
            this.loadData(true);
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
          Text('正在加载主题...')
            .fontSize(13)
            .fontColor('#667085')
            .margin({ top: 10 })
        }
        .width('100%')
        .layoutWeight(1)
        .justifyContent(FlexAlign.Center)
      } else if (this.errorText.length > 0 && this.topics.length === 0) {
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
              this.loadData(true);
            })
        }
        .width('100%')
        .layoutWeight(1)
        .justifyContent(FlexAlign.Center)
      } else {
        List() {
          ForEach(this.topics, (topic: Topic) => {
            ListItem() {
              this.topicRow(topic)
            }
            .margin({ left: 12, right: 12, top: 8 })
          }, (topic: Topic) => topic.tid.toString())
          ListItem() {
            Row() {
              if (this.loadingMore) {
                LoadingProgress()
                  .width(20)
                  .height(20)
                  .color('#3f5f90')
                Text('加载中...')
                  .fontSize(13)
                  .fontColor('#667085')
                  .margin({ left: 8 })
              } else if (this.page < this.totalPages) {
                Text('加载更多')
                  .fontSize(14)
                  .fontColor('#3f5f90')
                  .onClick(() => {
                    this.loadMore();
                  })
              } else {
                Text('没有更多了')
                  .fontSize(12)
                  .fontColor('#99A2AF')
              }
            }
            .width('100%')
            .justifyContent(FlexAlign.Center)
            .padding({ top: 12, bottom: 20 })
          }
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
