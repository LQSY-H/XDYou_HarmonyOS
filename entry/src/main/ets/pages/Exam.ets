import { router } from '@kit.ArkUI';
import { ExamService } from '../services/ExamService';
import { SemesterUtil } from '../services/EhallService';
import { ExamItemModel } from '../services/Models';
import { ToastUtil } from '../common/utils/ToastUtil';

/**
 * 考试安排（对标 Flutter ExamInfoWindow）：
 * 时间线 + 未完成/已完成分组，ReXCard 风格考试卡。
 */
@Entry
@Component
struct Exam {
  @State notFinished: ExamItemModel[] = [];
  @State finished: ExamItemModel[] = [];
  @State notArranged: ExamItemModel[] = [];
  @State loading: boolean = true;
  @State errorText: string = '';
  @State showNoArranged: boolean = false;

  aboutToAppear(): void {
    this.loadData();
  }

  private examTime(item: ExamItemModel): number {
    const raw: string = item.kssjms.length >= 10 ? item.kssjms : item.ksrq;
    if (raw.length < 10) {
      return 0;
    }
    const t: number = Date.parse(raw.substring(0, 10) + 'T00:00:00');
    return isNaN(t) ? 0 : t;
  }

  private async loadData(): Promise<void> {
    this.loading = true;
    this.errorText = '';
    try {
      const semCode: string = SemesterUtil.getCurrentSemesterCode();
      const body: string = await ExamService.getInstance().getExamSchedule(semCode);
      const all: ExamItemModel[] = ExamService.parseExamSchedule(body);
      const now: number = Date.now();
      const noArr: ExamItemModel[] = [];
      const notFin: ExamItemModel[] = [];
      const fin: ExamItemModel[] = [];
      for (const e of all) {
        if (e.ksrq.length === 0 && e.kssjms.length === 0) {
          noArr.push(e);
          continue;
        }
        const t: number = this.examTime(e);
        if (t > 0 && t < now) {
          fin.push(e);
        } else {
          notFin.push(e);
        }
      }
      const byTime = (a: ExamItemModel, b: ExamItemModel): number => this.examTime(a) - this.examTime(b);
      notFin.sort(byTime);
      fin.sort(byTime);
      this.notFinished = notFin;
      this.finished = fin;
      this.notArranged = noArr;
    } catch (e) {
      this.errorText = '加载失败，请检查网络或登录状态';
    }
    this.loading = false;
  }

  @Builder
  timelineDot(filled: boolean) {
    if (filled) {
      Circle()
        .width(12)
        .height(12)
        .fill('#3f5f90')
        .margin({ left: 10, right: 12 })
    } else {
      Row()
        .width(12)
        .height(12)
        .margin({ left: 10, right: 12 })
    }
  }

  @Builder
  sectionTitle(title: string) {
    Row() {
      this.timelineDot(true)
      Text(title)
        .fontSize(17)
        .fontWeight(FontWeight.Bold)
        .fontColor('#3f5f90')
    }
    .width('100%')
    .padding({ top: 8, bottom: 4 })
  }

  @Builder
  examCard(item: ExamItemModel) {
    Column() {
      Row() {
        Text(item.kcm)
          .fontSize(14)
          .fontWeight(FontWeight.Bold)
          .fontColor('#ffffff')
          .maxLines(1)
          .textOverflow({ overflow: TextOverflow.Ellipsis })
          .layoutWeight(1)
        if (item.ksmc.length > 0) {
          Text(item.ksmc)
            .fontSize(13)
            .fontWeight(FontWeight.Bold)
            .fontColor('#ffffff')
            .margin({ left: 8 })
        }
      }
      .width('100%')
      .padding({ left: 16, right: 16, top: 14, bottom: 8 })
      .backgroundColor('#3f5f90')

      Row() {
        Image($r('app.media.time'))
          .width(18)
          .height(18)
          .margin({ right: 4 })
        Text(item.kssjms.length > 0 ? item.kssjms : item.ksrq)
          .fontSize(13)
          .fontColor('#444444')
          .layoutWeight(1)
      }
      .width('100%')
      .padding({ left: 16, right: 16, top: 10 })

      Row() {
        Image($r('app.media.place'))
          .width(18)
          .height(18)
          .margin({ right: 4 })
        Text(item.jasmc.length > 0 ? item.jasmc : '待定')
          .fontSize(13)
          .fontColor('#444444')
          .layoutWeight(1)
        if (item.zw.length > 0) {
          Image($r('app.media.seat'))
            .width(18)
            .height(18)
            .margin({ right: 4 })
          Text(item.zw)
            .fontSize(13)
            .fontColor('#444444')
            .margin({ right: 8 })
        }
      }
      .width('100%')
      .padding({ left: 16, right: 8, top: 6, bottom: 12 })
    }
    .width('100%')
    .backgroundColor('#ffffff')
    .borderRadius(12)
    .clip(true)
  }

  @Builder
  emptyCard(text: string) {
    Text(text)
      .fontSize(20)
      .fontColor('#3f5f90')
      .textAlign(TextAlign.Center)
      .width('100%')
      .padding(14)
      .backgroundColor('#1A3f5f90')
      .borderRadius(12)
  }

  @Builder
  noArrangedDialog() {
    Column() {
      Row() {
        Text('目前无安排考试的科目')
          .fontSize(16)
          .fontWeight(FontWeight.Bold)
          .fontColor('#182431')
        Blank()
        Text('✕')
          .fontSize(18)
          .fontColor('#999999')
          .onClick(() => {
            this.showNoArranged = false;
          })
      }
      .width('100%')
      .margin({ bottom: 12 })
      if (this.notArranged.length === 0) {
        Text('目前所有科目均已安排考试')
          .fontSize(14)
          .fontColor('#667085')
          .margin({ top: 24, bottom: 24 })
      } else {
        ForEach(this.notArranged, (item: ExamItemModel) => {
          Text(item.kcm)
            .fontSize(14)
            .fontColor('#182431')
            .width('100%')
            .padding({ left: 12, right: 12, top: 10, bottom: 10 })
            .backgroundColor('#f7f7ff')
            .borderRadius(8)
            .margin({ bottom: 6 })
        }, (item: ExamItemModel) => item.kcm)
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
          Text('考试安排')
            .fontSize(17)
            .fontWeight(FontWeight.Medium)
            .fontColor('#182431')
            .margin({ left: 12 })
          Blank()
          Image($r('app.media.examschedule'))
            .width(22)
            .height(22)
            .objectFit(ImageFit.Contain)
            .margin({ right: 14 })
            .onClick(() => {
              this.showNoArranged = true;
            })
          Image($r('app.media.refresh'))
            .width(22)
            .height(22)
            .objectFit(ImageFit.Contain)
            .margin({ right: 14 })
            .onClick(() => {
              this.loadData();
              ToastUtil.show('正在获取最新考试安排');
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
            Text('正在获取最新考试安排')
              .fontSize(13)
              .fontColor('#667085')
              .margin({ top: 10 })
          }
          .width('100%')
          .layoutWeight(1)
          .justifyContent(FlexAlign.Center)
        } else if (this.errorText.length > 0 &&
          this.notFinished.length === 0 && this.finished.length === 0) {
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
        } else if (this.notFinished.length === 0 && this.finished.length === 0) {
          Column() {
            Text('目前没有考试安排')
              .fontSize(14)
              .fontColor('#667085')
          }
          .width('100%')
          .layoutWeight(1)
          .justifyContent(FlexAlign.Center)
        } else {
          Scroll() {
            Stack({ alignContent: Alignment.TopStart }) {
              Row()
                .width(2)
                .height('100%')
                .backgroundColor('#E3E6EB')
                .margin({ left: 15 })

              Column() {
                this.sectionTitle('未完成考试')
                if (this.notFinished.length === 0) {
                  Row() {
                    this.timelineDot(false)
                    Column() {
                      this.emptyCard('所有考试全部完成')
                    }
                    .layoutWeight(1)
                    .margin({ right: 12 })
                  }
                  .width('100%')
                  .padding({ top: 4, bottom: 4 })
                } else {
                  ForEach(this.notFinished, (item: ExamItemModel) => {
                    Row() {
                      this.timelineDot(false)
                      Column() {
                        this.examCard(item)
                      }
                      .layoutWeight(1)
                      .margin({ right: 12 })
                    }
                    .width('100%')
                    .padding({ top: 4, bottom: 4 })
                  }, (item: ExamItemModel) => item.kcm + item.ksrq + 'n')
                }

                this.sectionTitle('已完成考试')
                if (this.finished.length === 0) {
                  Row() {
                    this.timelineDot(false)
                    Column() {
                      this.emptyCard('一门还没考呢')
                    }
                    .layoutWeight(1)
                    .margin({ right: 12 })
                  }
                  .width('100%')
                  .padding({ top: 4, bottom: 20 })
                } else {
                  ForEach(this.finished, (item: ExamItemModel) => {
                    Row() {
                      this.timelineDot(false)
                      Column() {
                        this.examCard(item)
                      }
                      .layoutWeight(1)
                      .margin({ right: 12 })
                    }
                    .width('100%')
                    .padding({ top: 4, bottom: 4 })
                  }, (item: ExamItemModel) => item.kcm + item.ksrq + 'f')
                }
                Blank().height(20)
              }
              .width('100%')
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

      if (this.showNoArranged) {
        Stack({ alignContent: Alignment.Center }) {
          Column()
            .width('100%')
            .height('100%')
            .backgroundColor(0x66000000)
            .onClick(() => {
              this.showNoArranged = false;
            })
          this.noArrangedDialog()
        }
        .width('100%')
        .height('100%')
      }
    }
    .width('100%')
    .height('100%')
  }
}
