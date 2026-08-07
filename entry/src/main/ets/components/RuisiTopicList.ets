import { router } from '@kit.ArkUI';
import { Topic, TopicListResult } from '../services/RuisiModels';

/**
 * 睿思主题列表（可复用）：传入分页加载函数即可。
 */
@Component
export struct RuisiTopicList {
  @State topics: Topic[] = [];
  @State loading: boolean = true;
  @State loadingMore: boolean = false;
  @State errorText: string = '';
  @State page: number = 1;
  @State totalPages: number = 1;
  loadPage: (page: number) => Promise<TopicListResult> =
    (page: number): Promise<TopicListResult> => Promise.resolve(new TopicListResult());

  aboutToAppear(): void {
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
      const result: TopicListResult = await this.loadPage(this.page);
      this.totalPages = result.totalPages;
      if (refresh) {
        this.topics = result.topics;
      } else {
        this.topics = this.topics.concat(result.topics);
      }
      if (this.topics.length === 0) {
        this.errorText = '暂无内容';
      }
    } catch (e) {
      this.errorText = '加载失败，请稍后重试';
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
      }
      .width('100%')
      .margin({ top: 6 })
    }
    .alignItems(HorizontalAlign.Start)
    .width('100%')
    .padding(14)
    .backgroundColor('#f7f7ff')
    .borderRadius(12)
    .border({ width: 1, color: '#E3E6EB' })
    .onClick(() => {
      router.pushUrl({
        url: 'pages/RuisiDetail',
        params: { tid: topic.tid, title: topic.title }
      });
    })
  }

  build() {
    if (this.loading) {
      Column() {
        LoadingProgress()
          .width(28)
          .height(28)
          .color('#3f5f90')
      }
      .width('100%')
      .height('100%')
      .justifyContent(FlexAlign.Center)
    } else if (this.errorText.length > 0 && this.topics.length === 0) {
      Column() {
        Text(this.errorText)
          .fontSize(13)
          .fontColor('#667085')
      }
      .width('100%')
      .height('100%')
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
                .width(18)
                .height(18)
                .color('#3f5f90')
              Text('加载中...')
                .fontSize(12)
                .fontColor('#667085')
                .margin({ left: 6 })
            } else if (this.page < this.totalPages) {
              Text('加载更多')
                .fontSize(13)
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
          .padding({ top: 10, bottom: 16 })
        }
      }
      .width('100%')
      .height('100%')
      .scrollBar(BarState.Off)
    }
  }
}
