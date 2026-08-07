import { router } from '@kit.ArkUI';
import { AttendanceService } from '../services/AttendanceService';
import { ClassAttendance, ClassAttendanceDetail, AttendanceStatus } from '../services/AttendanceModels';
import { ToastUtil } from '../common/utils/ToastUtil';

/**
 * 考勤查询（对标 Flutter ClassAttendanceView）：
 * 时间线分组（取消/危险/正常/未知）+ ReXCard 风格课程卡。
 */
@Entry
@Component
struct Attendance {
  @State records: ClassAttendance[] = [];
  @State loading: boolean = true;
  @State errorText: string = '';
  @State detailList: ClassAttendanceDetail[] = [];
  @State showDetail: boolean = false;

  aboutToAppear(): void {
    this.loadData();
  }

  private async loadData(): Promise<void> {
    this.loading = true;
    this.errorText = '';
    try {
      this.records = await AttendanceService.getInstance().getAttendanceRecords();
    } catch (e) {
      this.errorText = '加载失败，请检查网络或登录状态';
    }
    this.loading = false;
  }

  private groupOf(status: AttendanceStatus): ClassAttendance[] {
    const list: ClassAttendance[] = [];
    for (const r of this.records) {
      if (r.getAttendanceStatus() === status) {
        list.push(r);
      }
    }
    return list;
  }

  private remainText(item: ClassAttendance): string {
    const total: number = item.totalTimes > 0 ? item.totalTimes : 0;
    const absence: number = parseInt(item.absenceCount) || 0;
    const remain: number = total > 0 ? Math.floor(total / 4) - absence : -1;
    return remain >= 0 ? remain.toString() + ' 次 / ' + total.toString() + ' 总课程' : '无法对应已有课程';
  }

  private async loadDetail(item: ClassAttendance): Promise<void> {
    this.showDetail = true;
    this.detailList = [];
    try {
      this.detailList = await AttendanceService.getInstance().getAttendanceDetail(
        item.courseId, item.clazzId, 1, 100);
    } catch (e) {
      ToastUtil.show('详情加载失败');
      this.showDetail = false;
    }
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
  infoRow(label: string, value: string) {
    Row() {
      Text(label)
        .fontSize(14)
        .fontWeight(FontWeight.Bold)
        .fontColor('#182431')
      Blank()
      Text(value)
        .fontSize(14)
        .fontColor('#444444')
    }
    .width('100%')
    .padding({ top: 4, bottom: 4 })
  }

  @Builder
  attendanceCard(item: ClassAttendance) {
    Column() {
      Row() {
        Text(item.courseName)
          .fontSize(14)
          .fontWeight(FontWeight.Bold)
          .fontColor('#ffffff')
          .maxLines(1)
          .textOverflow({ overflow: TextOverflow.Ellipsis })
          .layoutWeight(1)
        Text(item.getStatusLabel())
          .fontSize(13)
          .fontWeight(FontWeight.Bold)
          .fontColor('#ffffff')
          .margin({ left: 8 })
      }
      .width('100%')
      .padding({ left: 16, right: 16, top: 14, bottom: 8 })
      .backgroundColor('#3f5f90')

      Column() {
        this.infoRow('签到次数',
          item.checkInCount + ' 已签 / ' + item.absenceCount + ' 缺勤 / ' + item.requiredCheckIn + ' 应签')
        this.infoRow('复活次数', this.remainText(item))
        this.infoRow('请假次数',
          '事假 ' + item.personalLeave + ' / 病假 ' + item.sickLeave + ' / 公假 ' + item.officialLeave)
        this.infoRow('学习进度',
          '任务 ' + item.taskProgress + ' / 作业 ' + item.homeworkProgress + ' / 考试 ' + item.examProgress)
      }
      .width('100%')
      .padding({ left: 16, right: 16, top: 10, bottom: 14 })
    }
    .width('100%')
    .backgroundColor('#ffffff')
    .borderRadius(12)
    .clip(true)
    .onClick(() => {
      this.loadDetail(item);
    })
  }

  @Builder
  statusSection(title: string, list: ClassAttendance[]) {
    if (list.length > 0) {
      this.sectionTitle(title)
      ForEach(list, (item: ClassAttendance) => {
        Row() {
          this.timelineDot(false)
          Column() {
            this.attendanceCard(item)
          }
          .layoutWeight(1)
          .margin({ right: 12 })
        }
        .width('100%')
        .padding({ top: 4, bottom: 4 })
      }, (item: ClassAttendance) => item.courseId + item.className)
    }
  }

  @Builder
  detailDialog() {
    Column() {
      Row() {
        Text('考勤明细')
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
        LoadingProgress()
          .width(32)
          .height(32)
          .color('#3f5f90')
          .margin({ top: 40, bottom: 40 })
      } else {
        List() {
          ForEach(this.detailList, (d: ClassAttendanceDetail) => {
            ListItem() {
              Row() {
                Column() {
                  Text(d.name)
                    .fontSize(14)
                    .fontColor('#182431')
                    .maxLines(1)
                    .textOverflow({ overflow: TextOverflow.Ellipsis })
                  Text(d.submittime)
                    .fontSize(12)
                    .fontColor('#667085')
                    .margin({ top: 3 })
                }
                .alignItems(HorizontalAlign.Start)
                .layoutWeight(1)
                Text(d.getSignStatusLabel())
                  .fontSize(11)
                  .fontColor('#3f5f90')
              }
              .width('100%')
              .padding({ top: 8, bottom: 8 })
            }
          }, (d: ClassAttendanceDetail) => d.name + d.submittime)
        }
        .width('100%')
        .height(320)
        .scrollBar(BarState.Off)
      }
    }
    .width('88%')
    .height(420)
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
          Text('考勤查询')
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
              ToastUtil.show('正在刷新考勤...');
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
            Text('考勤数据的加载时间约半分钟，请耐心等待')
              .fontSize(13)
              .fontColor('#667085')
              .margin({ top: 10 })
          }
          .width('100%')
          .layoutWeight(1)
          .justifyContent(FlexAlign.Center)
        } else if (this.errorText.length > 0 && this.records.length === 0) {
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
        } else if (this.records.length === 0) {
          Column() {
            Text('没有找到课程数据')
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
                this.statusSection('取消', this.groupOf(AttendanceStatus.INELIGIBLE))
                this.statusSection('危险', this.groupOf(AttendanceStatus.WARNING))
                this.statusSection('正常', this.groupOf(AttendanceStatus.ELIGIBLE))
                this.statusSection('未知', this.groupOf(AttendanceStatus.UNKNOWN))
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
