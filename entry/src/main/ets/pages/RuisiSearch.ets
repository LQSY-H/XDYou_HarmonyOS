import { router } from '@kit.ArkUI';
import { RuisiApiService } from '../services/RuisiApiService';
import { SearchResult } from '../services/RuisiModels';
import { ToastUtil } from '../common/utils/ToastUtil';

/**
 * 睿思论坛：搜索。
 */
@Entry
@Component
struct RuisiSearch {
  @State keyword: string = '';
  @State results: SearchResult[] = [];
  @State loading: boolean = false;
  @State searched: boolean = false;
  @State errorText: string = '';

  private async doSearch(): Promise<void> {
    const kw: string = this.keyword.trim();
    if (kw.length === 0) {
      ToastUtil.show('请输入搜索关键词');
      return;
    }
    this.loading = true;
    this.errorText = '';
    try {
      this.results = await RuisiApiService.getInstance().search(kw, 1);
      this.searched = true;
      if (this.results.length === 0) {
        this.errorText = '未找到相关主题';
      }
    } catch (e) {
      this.errorText = '搜索失败，请稍后重试';
    }
    this.loading = false;
  }

  @Builder
  resultRow(item: SearchResult) {
    Column() {
      Text(item.title)
        .fontSize(15)
        .fontColor('#182431')
        .maxLines(2)
        .textOverflow({ overflow: TextOverflow.Ellipsis })
      if (item.excerpt.length > 0) {
        Text(item.excerpt)
          .fontSize(12)
          .fontColor('#667085')
          .maxLines(2)
          .textOverflow({ overflow: TextOverflow.Ellipsis })
          .margin({ top: 4 })
      }
      Row() {
        Text(item.forumName.length > 0 ? item.forumName : '')
          .fontSize(11)
          .fontColor('#3f5f90')
        Blank()
        Text(item.author + ' · 回 ' + item.replies.toString() + ' · ' + item.postTime)
          .fontSize(11)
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
    .onClick(() => {
      router.pushUrl({
        url: 'pages/RuisiDetail',
        params: { tid: item.tid, title: item.title }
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
        Text('搜索')
          .fontSize(17)
          .fontWeight(FontWeight.Medium)
          .fontColor('#182431')
          .margin({ left: 12 })
      }
      .width('100%')
      .height(48)
      .padding({ left: 14, right: 14 })
      .backgroundColor('#ffffff')

      Row() {
        TextInput({ placeholder: '输入关键词搜索帖子', text: this.keyword })
          .height(40)
          .fontSize(14)
          .backgroundColor('#f1f3f5')
          .borderRadius(20)
          .padding({ left: 14, right: 14 })
          .layoutWeight(1)
          .onChange((value: string) => {
            this.keyword = value;
          })
          .onSubmit(() => {
            this.doSearch();
          })
        Button('搜索')
          .height(40)
          .fontSize(14)
          .backgroundColor('#3f5f90')
          .fontColor('#ffffff')
          .margin({ left: 10 })
          .enabled(!this.loading)
          .onClick(() => {
            this.doSearch();
          })
      }
      .width('100%')
      .padding({ left: 12, right: 12, top: 10 })

      if (this.loading) {
        Column() {
          LoadingProgress()
            .width(32)
            .height(32)
            .color('#3f5f90')
          Text('搜索中...')
            .fontSize(13)
            .fontColor('#667085')
            .margin({ top: 10 })
        }
        .width('100%')
        .layoutWeight(1)
        .justifyContent(FlexAlign.Center)
      } else if (this.errorText.length > 0) {
        Column() {
          Text(this.errorText)
            .fontSize(14)
            .fontColor('#667085')
        }
        .width('100%')
        .layoutWeight(1)
        .justifyContent(FlexAlign.Center)
      } else if (this.searched) {
        List() {
          ForEach(this.results, (item: SearchResult) => {
            ListItem() {
              this.resultRow(item)
            }
            .margin({ left: 12, right: 12, top: 8 })
          }, (item: SearchResult) => item.tid.toString())
        }
        .width('100%')
        .layoutWeight(1)
        .scrollBar(BarState.Off)
      } else {
        Column() {
          Text('搜索全站帖子')
            .fontSize(13)
            .fontColor('#99A2AF')
        }
        .width('100%')
        .layoutWeight(1)
        .justifyContent(FlexAlign.Center)
      }
    }
    .width('100%')
    .height('100%')
    .backgroundColor('#fefefe')
  }
}
