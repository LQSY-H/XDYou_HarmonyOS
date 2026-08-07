import { router } from '@kit.ArkUI';
import { PreferenceUtil } from '../common/database/PreferenceUtil';
import { ScoreService } from '../services/ScoreService';
import { ScoreItemModel, ComposeDetail } from '../services/Models';
import { ToastUtil } from '../common/utils/ToastUtil';

/**
 * 成绩查询（对标 Flutter ScorePage）：
 * 搜索框 + 学期/类型筛选 + ReXCard 风格成绩卡 + 点击查看成绩构成。
 */
@Entry
@Component
struct Score {
  @State all: ScoreItemModel[] = [];
  @State toShow: ScoreItemModel[] = [];
  @State semesters: string[] = [];
  @State statuses: string[] = [];
  @State searchText: string = '';
  @State chosenSemester: string = '';
  @State chosenStatus: string = '';
  @State loading: boolean = true;
  @State errorText: string = '';
  @State showSemesterDialog: boolean = false;
  @State showTypeDialog: boolean = false;
  @State showDetail: boolean = false;
  @State detailList: ComposeDetail[] = [];

  aboutToAppear(): void {
    this.loadData();
  }

  private async loadData(): Promise<void> {
    this.loading = true;
    this.errorText = '';
    try {
      const sid: string = PreferenceUtil.getString('ids_account');
      const body: string = await ScoreService.getInstance().getScores(sid);
      this.all = ScoreService.parseScores(body);
      // 学期列表（从数据中提取，保持原始顺序）
      const semSet: string[] = [];
      const typeSet: string[] = [];
      for (const it of this.all) {
        if (it.xnxqdm.length > 0 && semSet.indexOf(it.xnxqdm) < 0) {
          semSet.push(it.xnxqdm);
        }
        if (it.xgxklbdmDisplay.length > 0 && typeSet.indexOf(it.xgxklbdmDisplay) < 0) {
          typeSet.push(it.xgxklbdmDisplay);
        }
      }
      this.semesters = semSet;
      this.statuses = typeSet;
      this.applyFilter();
    } catch (e) {
      this.errorText = '加载失败，请检查网络或登录状态';
    }
    this.loading = false;
  }

  private applyFilter(): void {
    const kw: string = this.searchText.trim();
    const list: ScoreItemModel[] = [];
    for (const it of this.all) {
      if (this.chosenSemester.length > 0 && it.xnxqdm !== this.chosenSemester) {
        continue;
      }
      if (this.chosenStatus.length > 0 && it.xgxklbdmDisplay !== this.chosenStatus) {
        continue;
      }
      if (kw.length > 0 && it.xskcm.indexOf(kw) < 0) {
        continue;
      }
      list.push(it);
    }
    this.toShow = list;
  }

  private scoreStr(item: ScoreItemModel): string {
    const raw: string = item.zcj.trim();
    if (raw.length === 0) {
      return '暂无';
    }
    const n: number = parseFloat(raw);
    if (!isNaN(n)) {
      return Math.floor(n).toString();
    }
    return raw;
  }

  private gpaOf(item: ScoreItemModel): string {
    const raw: string = item.zcj.trim();
    if (raw.length === 0) {
      return '0.0';
    }
    const n: number = parseFloat(raw);
    if (isNaN(n)) {
      if (raw === '优秀') return '4.0';
      if (raw === '良好') return '3.8';
      if (raw === '中等') return '3.2';
      if (raw === '及格') return '2.4';
      if (raw === '通过') return '3.2';
      return '0.0';
    }
    if (n >= 95) return '4.0';
    if (n >= 90) return '3.9';
    if (n >= 84) return '3.8';
    if (n >= 80) return '3.6';
    if (n >= 76) return '3.4';
    if (n >= 73) return '3.2';
    if (n >= 70) return '3.0';
    if (n >= 67) return '2.7';
    if (n >= 64) return '2.4';
    if (n >= 62) return '2.2';
    if (n >= 60) return '2.0';
    return '0.0';
  }

  private async openDetail(item: ScoreItemModel): Promise<void> {
    this.showDetail = true;
    this.detailList = [];
    try {
      this.detailList = await ScoreService.getInstance().getScoreDetail(item.jxbid, item.xnxqdm);
    } catch (e) {
      this.detailList = [];
    }
  }

  @Builder
  scoreCard(item: ScoreItemModel) {
    Column() {
      // 顶部深蓝条：课程名 + 课程性质
      Row() {
        Text((item.sfjg === '0' ? '[挂] ' : '') + item.xskcm)
          .fontSize(14)
          .fontWeight(FontWeight.Bold)
          .fontColor('#ffffff')
          .maxLines(1)
          .textOverflow({ overflow: TextOverflow.Ellipsis })
          .layoutWeight(1)
        if (item.xgxklbdmDisplay.length > 0) {
          Text(item.xgxklbdmDisplay)
            .fontSize(13)
            .fontWeight(FontWeight.Bold)
            .fontColor('#ffffff')
            .margin({ left: 8 })
        }
      }
      .width('100%')
      .padding({ left: 16, right: 16, top: 16, bottom: 8 })
      .backgroundColor('#3f5f90')

      // 底部：学分 / GPA / 成绩
      Row() {
        Text('学分: ' + item.xf)
          .fontSize(14)
          .fontColor('#444444')
          .layoutWeight(2)
        Text('GPA: ' + this.gpaOf(item))
          .fontSize(14)
          .fontColor('#444444')
          .layoutWeight(3)
        Text('成绩: ' + this.scoreStr(item))
          .fontSize(14)
          .fontColor('#444444')
          .layoutWeight(3)
      }
      .width('100%')
      .padding({ left: 16, right: 16, top: 12, bottom: 16 })
    }
    .width('100%')
    .backgroundColor('#ffffff')
    .borderRadius(12)
    .clip(true)
    .onClick(() => {
      this.openDetail(item);
    })
  }

  @Builder
  pickerDialog(title: string, options: string[], onPick: (v: string) => void, allLabel: string) {
    Column() {
      Text(title)
        .fontSize(16)
        .fontWeight(FontWeight.Bold)
        .fontColor('#182431')
      Column() {
        Row() {
          Text(allLabel)
            .fontSize(15)
            .fontColor('#182431')
          Blank()
          if (this.chosenSemester === '' && title.indexOf('学期') >= 0) {
            Text('✓').fontColor('#3f5f90').fontSize(15)
          }
          if (this.chosenStatus === '' && title.indexOf('类型') >= 0) {
            Text('✓').fontColor('#3f5f90').fontSize(15)
          }
        }
        .width('100%')
        .height(46)
        .padding({ left: 16, right: 16 })
        .onClick(() => {
          onPick('');
        })
        ForEach(options, (opt: string) => {
          Row() {
            Text(opt)
              .fontSize(15)
              .fontColor('#182431')
            Blank()
            if ((title.indexOf('学期') >= 0 && opt === this.chosenSemester) ||
              (title.indexOf('类型') >= 0 && opt === this.chosenStatus)) {
              Text('✓').fontColor('#3f5f90').fontSize(15)
            }
          }
          .width('100%')
          .height(46)
          .padding({ left: 16, right: 16 })
          .onClick(() => {
            onPick(opt);
          })
        }, (opt: string) => opt)
      }
      .margin({ top: 12 })
      .backgroundColor('#f7f7ff')
      .borderRadius(10)
    }
    .width('80%')
    .padding(20)
    .backgroundColor('#ffffff')
    .borderRadius(16)
  }

  @Builder
  detailDialog() {
    Column() {
      Row() {
        Text('成绩详情')
          .fontSize(16)
          .fontWeight(FontWeight.Bold)
          .fontColor('#182431')
        Blank()
        Text('✕')
          .fontSize(18)
          .fontColor('#999999')
          .onClick(() => {
            this.showDetail = false;
          })
      }
      .width('100%')
      .margin({ bottom: 10 })
      if (this.detailList.length === 0) {
        Text('未提供详情信息')
          .fontSize(14)
          .fontColor('#667085')
          .margin({ top: 30, bottom: 30 })
      } else {
        ForEach(this.detailList, (d: ComposeDetail) => {
          Row() {
            Text(d.content)
              .fontSize(14)
              .fontColor('#182431')
              .layoutWeight(1)
            Text(d.ratio)
              .fontSize(13)
              .fontColor('#667085')
              .margin({ right: 10 })
            Text(d.score)
              .fontSize(14)
              .fontWeight(FontWeight.Medium)
              .fontColor('#3f5f90')
          }
          .width('100%')
          .height(42)
          .padding({ left: 12, right: 12 })
          .backgroundColor('#f7f7ff')
          .borderRadius(8)
          .margin({ bottom: 6 })
        }, (d: ComposeDetail) => d.content + d.ratio)
      }
    }
    .width('85%')
    .padding(18)
    .backgroundColor('#ffffff')
    .borderRadius(16)
  }

  build() {
    Stack() {
      Column() {
        Row() {
          Image($r('app.media.back'))
            .width(22)
            .height(22)
            .objectFit(ImageFit.Contain)
            .onClick(() => {
              router.back();
            })
          Text('成绩查询')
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
              ToastUtil.show('正在获取最新成绩信息');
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
            Text('正在获取最新成绩信息，请不要退出页面')
              .fontSize(13)
              .fontColor('#667085')
              .margin({ top: 10 })
          }
          .width('100%')
          .layoutWeight(1)
          .justifyContent(FlexAlign.Center)
        } else if (this.errorText.length > 0 && this.all.length === 0) {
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
          Column() {
            // 搜索框
            Row() {
              Image($r('app.media.search'))
                .width(20)
                .height(20)
                .margin({ left: 10, right: 6 })
              TextInput({ placeholder: '搜索成绩记录', text: this.searchText })
                .fontSize(14)
                .backgroundColor('#ffffff')
                .height(42)
                .layoutWeight(1)
                .onChange((value: string) => {
                  this.searchText = value;
                  this.applyFilter();
                })
            }
            .width('100%')
            .height(42)
            .backgroundColor('#ffffff')
            .borderRadius(21)
            .border({ width: 1, color: '#E3E6EB' })

            // 学期 / 类型筛选
            Row() {
              Button('学期 ' + (this.chosenSemester === '' ? '所有学期' : this.chosenSemester))
                .height(34)
                .fontSize(13)
                .backgroundColor('#f7f7ff')
                .fontColor('#3f5f90')
                .layoutWeight(1)
                .onClick(() => {
                  this.showSemesterDialog = true;
                })
              Button('类型 ' + (this.chosenStatus === '' ? '所有类型' : this.chosenStatus))
                .height(34)
                .fontSize(13)
                .backgroundColor('#f7f7ff')
                .fontColor('#3f5f90')
                .layoutWeight(1)
                .margin({ left: 8 })
                .onClick(() => {
                  this.showTypeDialog = true;
                })
            }
            .width('100%')
            .margin({ top: 8 })

            if (this.toShow.length === 0) {
              Column() {
                Text('未筛查到符合请求的记录')
                  .fontSize(14)
                  .fontColor('#667085')
              }
              .width('100%')
              .layoutWeight(1)
              .justifyContent(FlexAlign.Center)
            } else {
              List() {
                ForEach(this.toShow, (item: ScoreItemModel) => {
                  ListItem() {
                    this.scoreCard(item)
                  }
                  .margin({ top: 8 })
                }, (item: ScoreItemModel) => item.jxbid + item.xskcm)
              }
              .width('100%')
              .layoutWeight(1)
              .scrollBar(BarState.Off)
              .margin({ top: 6 })
            }
          }
          .width('100%')
          .layoutWeight(1)
          .padding({ left: 12, right: 12 })
        }
      }
      .width('100%')
      .height('100%')
      .backgroundColor('#fefefe')

      if (this.showSemesterDialog) {
        Stack({ alignContent: Alignment.Center }) {
          Column()
            .width('100%')
            .height('100%')
            .backgroundColor(0x66000000)
            .onClick(() => {
              this.showSemesterDialog = false;
            })
          this.pickerDialog('选择学期', this.semesters, (v: string) => {
            this.chosenSemester = v;
            this.showSemesterDialog = false;
            this.applyFilter();
          }, '所有学期')
        }
        .width('100%')
        .height('100%')
      }
      if (this.showTypeDialog) {
        Stack({ alignContent: Alignment.Center }) {
          Column()
            .width('100%')
            .height('100%')
            .backgroundColor(0x66000000)
            .onClick(() => {
              this.showTypeDialog = false;
            })
          this.pickerDialog('选择类型', this.statuses, (v: string) => {
            this.chosenStatus = v;
            this.showTypeDialog = false;
            this.applyFilter();
          }, '所有类型')
        }
        .width('100%')
        .height('100%')
      }
      if (this.showDetail) {
        Stack({ alignContent: Alignment.Center }) {
          Column()
            .width('100%')
            .height('100%')
            .backgroundColor(0x66000000)
            .onClick(() => {
              this.showDetail = false;
            })
          this.detailDialog()
        }
        .width('100%')
        .height('100%')
      }
    }
    .width('100%')
    .height('100%')
  }
}
