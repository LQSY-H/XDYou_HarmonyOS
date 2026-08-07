import { router } from '@kit.ArkUI';
import { SportService, SportScore, SportScoreOfYear, SportItem, SportClassItem } from '../services/SportService';
import { PreferenceUtil } from '../common/database/PreferenceUtil';
import { ToastUtil } from '../common/utils/ToastUtil';

/**
 * 体育查询（对标 Flutter SportWindow）：
 * Tab1 体测成绩：四年总分卡 + 各学期成绩表
 * Tab2 课程信息：体育课列表
 */
@Entry
@Component
struct Sport {
  @State currentTabIndex: number = 0;
  @State score: SportScore | null = null;
  @State classes: SportClassItem[] = [];
  @State loadingScore: boolean = true;
  @State loadingClass: boolean = true;
  @State errorText: string = '';
  @State hasPwd: boolean = false;

  aboutToAppear(): void {
    this.hasPwd = PreferenceUtil.getBool('sport_pwd_set', false) ||
      PreferenceUtil.getString('sport_password').length > 0;
    this.loadScore();
    this.loadClass();
  }

  private async loadScore(): Promise<void> {
    this.loadingScore = true;
    this.errorText = '';
    if (!this.hasPwd) {
      this.errorText = '请先在设置中填写体育系统密码';
      this.loadingScore = false;
      return;
    }
    try {
      const service: SportService = SportService.getInstance();
      await service.login(false);
      this.score = await service.getScore();
    } catch (e) {
      this.errorText = String(e);
    }
    this.loadingScore = false;
  }

  private async loadClass(): Promise<void> {
    this.loadingClass = true;
    if (!this.hasPwd) {
      this.loadingClass = false;
      return;
    }
    try {
      const service: SportService = SportService.getInstance();
      await service.login(false);
      this.classes = await service.getClass();
    } catch (e) {
      this.classes = [];
    }
    this.loadingClass = false;
  }

  private qualified(rank: string): boolean {
    return rank.indexOf('不') < 0;
  }

  private qualColor(rank: string): string {
    return this.qualified(rank) ? '#2e7d32' : '#c62828';
  }

  private badgeColor(rank: string): string {
    return this.qualified(rank) ? '#1B5E20' : '#B71C1C';
  }

  private chipBg(color: string): string {
    return '#' + '4D' + color.substring(1);
  }

  private unitOf(item: SportItem): string {
    const raw: string = item.actualScore;
    if (raw.indexOf('/') >= 0) {
      const parts: string[] = raw.split('/');
      return parts[0] + 'cm/' + parts[1] + 'kg';
    }
    let unit: string = item.examUnit;
    if (unit.indexOf('.') >= 0) {
      unit = unit.substring(0, unit.indexOf('.'));
    }
    return raw + unit;
  }

  // ==================== 体测成绩 ====================

  @Builder
  totalCard() {
    if (this.score !== null) {
      Column() {
        Row() {
          Text('四年总分')
            .fontSize(14)
            .fontWeight(FontWeight.Bold)
            .fontColor('#ffffff')
            .layoutWeight(1)
        }
        .width('100%')
        .padding({ left: 16, right: 16, top: 14, bottom: 8 })
        .backgroundColor('#3f5f90')

        Column() {
          Row() {
            Row() {
              Text('总分')
                .fontSize(11)
                .fontColor('#444444')
                .margin({ right: 6 })
              Text(this.score.total)
                .fontSize(13)
                .fontWeight(FontWeight.Bold)
                .fontColor(this.qualColor(this.score.rank))
                .padding({ left: 12, right: 12, top: 6, bottom: 6 })
                .backgroundColor(this.chipBg(this.qualColor(this.score.rank)))
                .borderRadius(6)
            }
            .layoutWeight(1)
            Row() {
              Text('等级')
                .fontSize(11)
                .fontColor('#444444')
                .margin({ right: 6 })
              Text(this.score.rank)
                .fontSize(13)
                .fontWeight(FontWeight.Bold)
                .fontColor(this.qualColor(this.score.rank))
                .padding({ left: 12, right: 12, top: 6, bottom: 6 })
                .backgroundColor(this.chipBg(this.qualColor(this.score.rank)))
                .borderRadius(6)
            }
            .layoutWeight(1)
            .justifyContent(FlexAlign.End)
          }
          .width('100%')
          .padding({ top: 8, bottom: 8 })

          Divider().color('#E8E8E8').strokeWidth(0.5).margin({ left: 0, right: 0 })

          Text(this.score.detail.split('\\')[0])
            .fontSize(12)
            .fontColor('#444444')
            .textAlign(TextAlign.Center)
            .width('100%')
            .padding({ top: 4, bottom: 4 })
        }
        .width('100%')
        .padding({ left: 16, right: 16, top: 2, bottom: 12 })
      }
      .width('100%')
      .backgroundColor('#ffffff')
      .borderRadius(12)
      .clip(true)
    }
  }

  @Builder
  yearScoreCard(year: SportScoreOfYear) {
    Column() {
      Row() {
        Text(year.year + ' 第' + year.gradeType)
          .fontSize(14)
          .fontWeight(FontWeight.Bold)
          .fontColor('#ffffff')
          .maxLines(1)
          .textOverflow({ overflow: TextOverflow.Ellipsis })
          .layoutWeight(1)
        Text('总分：')
          .fontSize(11)
          .fontColor('#ffffff')
          .margin({ left: 8 })
        Text(year.totalScore)
          .fontSize(13)
          .fontWeight(FontWeight.Bold)
          .fontColor('#ffffff')
          .padding({ left: 12, right: 12, top: 6, bottom: 6 })
          .backgroundColor(this.badgeColor(year.rank))
          .borderRadius(6)
      }
      .width('100%')
      .padding({ left: 16, right: 16, top: 14, bottom: 8 })
      .backgroundColor('#3f5f90')

      Column() {
        if (year.details.length > 0) {
          Row() {
            Text('项目').fontSize(13).fontColor('#444444').layoutWeight(1.2)
            Text('数据').fontSize(13).fontColor('#444444').layoutWeight(1.4)
            Text('分数').fontSize(13).fontColor('#444444').layoutWeight(0.8)
            Text('及格').fontSize(13).fontColor('#444444').layoutWeight(0.4).textAlign(TextAlign.End)
          }
          .width('100%')
          Divider().color('#E8E8E8').strokeWidth(0.5)
          ForEach(year.details, (item: SportItem) => {
            Row() {
              Text(item.examName).fontSize(13).fontColor('#182431').layoutWeight(1.2)
              Text(this.unitOf(item)).fontSize(13).fontColor('#182431').layoutWeight(1.4)
              Text(item.score.toString() + '分').fontSize(13).fontColor('#182431').layoutWeight(0.8)
              Text(item.score >= 60 ? '✓' : '✕')
                .fontSize(14)
                .fontColor(item.score >= 60 ? '#2e7d32' : '#c62828')
                .layoutWeight(0.4)
                .textAlign(TextAlign.End)
            }
            .width('100%')
            .padding({ top: 5, bottom: 5 })
          }, (item: SportItem) => item.examName + year.year)
        } else {
          Text(year.moreInfo)
            .fontSize(13)
            .fontColor('#444444')
            .width('100%')
            .padding({ top: 6, bottom: 6 })
        }
      }
      .width('100%')
      .padding({ left: 16, right: 16, top: 8, bottom: 12 })
    }
    .width('100%')
    .backgroundColor('#ffffff')
    .borderRadius(12)
    .clip(true)
  }

  @Builder
  scoreTab() {
    Column() {
      if (this.loadingScore) {
        Column() {
          LoadingProgress()
            .width(32)
            .height(32)
            .color('#3f5f90')
          Text('正在获取体测成绩...')
            .fontSize(13)
            .fontColor('#667085')
            .margin({ top: 10 })
        }
        .width('100%')
        .padding({ top: 40 })
      } else if (this.errorText.length > 0) {
        Column() {
          Text(this.errorText)
            .fontSize(14)
            .fontColor('#667085')
            .textAlign(TextAlign.Center)
            .margin({ left: 24, right: 24 })
          Button('重新加载')
            .fontSize(14)
            .height(38)
            .backgroundColor('#3f5f90')
            .fontColor('#ffffff')
            .margin({ top: 14 })
            .onClick(() => {
              this.loadScore();
            })
        }
        .width('100%')
        .padding({ top: 40 })
      } else {
        Scroll() {
          Column() {
            Column() {
              this.totalCard()
            }
            .margin({ left: 12, right: 12, top: 8 })
            if (this.score !== null) {
              ForEach(this.score.list, (year: SportScoreOfYear) => {
                Column() {
                  this.yearScoreCard(year)
                }
                .margin({ left: 12, right: 12, top: 8 })
              }, (year: SportScoreOfYear) => year.year)
            }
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
    .layoutWeight(1)
    .justifyContent(FlexAlign.Start)
  }

  // ==================== 课程信息 ====================

  @Builder
  classCard(item: SportClassItem) {
    Column() {
      Row() {
        Text(item.termToShow)
          .fontSize(14)
          .fontWeight(FontWeight.Bold)
          .fontColor('#ffffff')
          .maxLines(1)
          .textOverflow({ overflow: TextOverflow.Ellipsis })
          .layoutWeight(1)
        if (item.score.search(/[0-9]/) >= 0) {
          Text(item.score)
            .fontSize(13)
            .fontWeight(FontWeight.Bold)
            .fontColor('#ffffff')
            .margin({ left: 8 })
        }
      }
      .width('100%')
      .padding({ left: 16, right: 16, top: 14, bottom: 8 })
      .backgroundColor('#3f5f90')

      Column() {
        Row() {
          Image($r('app.media.time'))
            .width(16)
            .height(16)
            .margin({ right: 4 })
          Text('周' + (item.week === 7 ? '日' : '一二三四五六'.charAt(item.week - 1)) +
            ' 第' + item.start.toString() + '节到第' + item.stop.toString() + '节')
            .fontSize(13)
            .fontColor('#444444')
        }
        .width('100%')
        .padding({ top: 8, bottom: 4 })
        Row() {
          Image($r('app.media.account'))
            .width(16)
            .height(16)
            .margin({ right: 4 })
          Text(item.teacher)
            .fontSize(13)
            .fontColor('#444444')
            .layoutWeight(1)
          Image($r('app.media.place'))
            .width(16)
            .height(16)
            .margin({ right: 4 })
          Text(item.place.length > 0 ? item.place : '待定')
            .fontSize(13)
            .fontColor('#444444')
        }
        .width('100%')
        .padding({ top: 4, bottom: 12 })
      }
      .width('100%')
      .padding({ left: 16, right: 16 })
    }
    .width('100%')
    .backgroundColor('#ffffff')
    .borderRadius(12)
    .clip(true)
  }

  @Builder
  classTab() {
    Column() {
      if (this.loadingClass) {
        Column() {
          LoadingProgress()
            .width(32)
            .height(32)
            .color('#3f5f90')
          Text('正在获取课程信息...')
            .fontSize(13)
            .fontColor('#667085')
            .margin({ top: 10 })
        }
        .width('100%')
        .padding({ top: 40 })
      } else if (this.classes.length === 0) {
        Column() {
          Text('未查询到课程信息')
            .fontSize(14)
            .fontColor('#667085')
          Button('重新加载')
            .fontSize(14)
            .height(38)
            .backgroundColor('#3f5f90')
            .fontColor('#ffffff')
            .margin({ top: 14 })
            .onClick(() => {
              this.loadClass();
            })
        }
        .width('100%')
        .padding({ top: 40 })
      } else {
        Scroll() {
          Column() {
            ForEach(this.classes, (item: SportClassItem) => {
              Column() {
                this.classCard(item)
              }
              .margin({ left: 12, right: 12, top: 8 })
            }, (item: SportClassItem) => item.term + item.name + item.start.toString())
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
    .layoutWeight(1)
    .justifyContent(FlexAlign.Start)
  }

  @Builder
  tabBarBuilder(title: string, index: number) {
    Text(title)
      .fontSize(15)
      .fontColor(this.currentTabIndex === index ? '#3f5f90' : '#667085')
      .fontWeight(this.currentTabIndex === index ? FontWeight.Bold : FontWeight.Normal)
      .padding({ left: 20, right: 20, top: 10, bottom: 10 })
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
        Text('体育查询')
          .fontSize(17)
          .fontWeight(FontWeight.Medium)
          .fontColor('#182431')
          .margin({ left: 12 })
      }
      .width('100%')
      .height(48)
      .padding({ left: 14, right: 14 })
      .backgroundColor('#ffffff')

      Tabs({ barPosition: BarPosition.Start, index: this.currentTabIndex }) {
        TabContent() {
          Column() {
            this.scoreTab()
          }
          .width('100%')
          .height('100%')
        }
        .tabBar(this.tabBarBuilder('体测成绩', 0))

        TabContent() {
          Column() {
            this.classTab()
          }
          .width('100%')
          .height('100%')
        }
        .tabBar(this.tabBarBuilder('课程信息', 1))
      }
      .width('100%')
      .layoutWeight(1)
      .barMode(BarMode.Fixed)
      .onChange((index: number) => {
        this.currentTabIndex = index;
      })
    }
    .width('100%')
    .height('100%')
    .backgroundColor('#fefefe')
  }
}
