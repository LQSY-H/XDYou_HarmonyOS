import { router } from '@kit.ArkUI';
import { RuisiApiService } from '../services/RuisiApiService';
import { TopicDetail, Post, ImageAttachment } from '../services/RuisiModels';
import { ToastUtil } from '../common/utils/ToastUtil';

function plainText(html: string): string {
  let s: string = html;
  s = s.replace(/\[\[quote\]\]/g, '\n[引用]');
  s = s.replace(/\[\[\/quote\]\]/g, '[/引用]\n');
  s = s.replace(/\[\[(smile|img):[^\]]*\]\]/g, '[图片]');
  s = s.replace(/<[^>]+>/g, '');
  s = s.replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&').replace(/&quot;/g, '"');
  return s.trim();
}

/**
 * 睿思论坛：主题详情（楼层阅读，支持翻页）。
 */
@Entry
@Component
struct RuisiDetail {
  @State tid: number = 0;
  @State title: string = '';
  @State detail: TopicDetail | null = null;
  @State loading: boolean = true;
  @State errorText: string = '';
  @State page: number = 1;

  aboutToAppear(): void {
    const params = router.getParams() as Record<string, Object>;
    if (params) {
      this.tid = (params['tid'] as number) || 0;
      this.title = (params['title'] as string) || '';
    }
    this.loadData();
  }

  private async loadData(): Promise<void> {
    this.loading = true;
    this.errorText = '';
    try {
      const d: TopicDetail | null = await RuisiApiService.getInstance().getTopicDetail(this.tid, this.page);
      if (d === null) {
        this.errorText = '主题加载失败';
      } else {
        this.detail = d;
      }
    } catch (e) {
      this.errorText = '加载失败，请检查网络或稍后重试';
    }
    this.loading = false;
  }

  private loadMore(): void {
    if (this.detail !== null && this.page < this.detail.totalPages && !this.loading) {
      this.page++;
      this.loadData();
    }
  }

  private detailSafe(): TopicDetail {
    return this.detail as TopicDetail;
  }

  @Builder
  postCard(post: Post, index: number) {
    Column() {
      Row() {
        Text(post.author.length > 0 ? post.author : '匿名')
          .fontSize(14)
          .fontWeight(FontWeight.Medium)
          .fontColor('#182431')
        Blank()
        Text(post.floor > 0 ? post.floor.toString() + ' 楼' : (index + 1).toString() + ' 楼')
          .fontSize(12)
          .fontColor('#99A2AF')
      }
      .width('100%')
      Text(post.time)
        .fontSize(11)
        .fontColor('#99A2AF')
        .margin({ top: 3 })
      Text(plainText(post.content))
        .fontSize(14)
        .fontColor('#182431')
        .lineHeight(22)
        .width('100%')
        .margin({ top: 8 })
      ForEach(post.images, (img: ImageAttachment) => {
        Image(img.thumbUrl.length > 0 ? img.thumbUrl : img.url)
          .width('100%')
          .height(180)
          .objectFit(ImageFit.Contain)
          .backgroundColor('#fefefe')
          .borderRadius(8)
          .margin({ top: 8 })
          .onClick(() => {
            ToastUtil.show('长按图片可保存（开发中）');
          })
      }, (img: ImageAttachment) => img.aid.toString())
    }
    .alignItems(HorizontalAlign.Start)
    .width('100%')
    .padding(14)
    .backgroundColor('#f7f7ff')
    .borderRadius(12)
    .margin({ left: 12, right: 12, top: 8 })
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
        Text(this.title.length > 0 ? this.title : '主题详情')
          .fontSize(16)
          .fontWeight(FontWeight.Medium)
          .fontColor('#182431')
          .margin({ left: 12 })
          .layoutWeight(1)
          .maxLines(1)
          .textOverflow({ overflow: TextOverflow.Ellipsis })
        if (this.detail !== null) {
          Text(this.page.toString() + '/' + this.detail.totalPages.toString() + ' 页')
            .fontSize(12)
            .fontColor('#99A2AF')
            .margin({ right: 14 })
        }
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
      } else if (this.errorText.length > 0 || this.detail === null) {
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
        List() {
          ForEach(this.detailSafe().posts, (post: Post, index: number) => {
            ListItem() {
              this.postCard(post, index)
            }
          }, (post: Post) => post.pid.toString())
          ListItem() {
            Row() {
              if (this.page < this.detailSafe().totalPages) {
                Text('加载下一页')
                  .fontSize(14)
                  .fontColor('#3f5f90')
                  .onClick(() => {
                    this.loadMore();
                  })
              } else {
                Text('已到末页')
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
