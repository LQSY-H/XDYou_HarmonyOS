import { router } from '@kit.ArkUI';
import { ExperimentService } from '../services/ExperimentService';
import { ExperimentData, TimeRange } from '../services/Models';
import { PreferenceUtil } from '../common/database/PreferenceUtil';
import { ToastUtil } from '../common/utils/ToastUtil';

/**
 * 实验信息页：物理实验（需实验密码）与其他实验。
 */
@Entry
@Component
struct Experiment {
  @State physics: ExperimentData[] = [];
  @State others: ExperimentData[] = [];
  @State loading: boolean = true;
  @State errorText: string = '';
  @State progressText: string = '';
  @State hasPhysicsPwd: boolean = false;

  aboutToAppear(): void {
    this.hasPhysicsPwd = PreferenceUtil.getBool('physics_pwd_set', false) ||
      PreferenceUtil.getString('physics_pwd').length > 0;
    this.loadData();
  }

  private async loadData(): Promise<void> {
    this.loading = true;
    this.errorText = '';
    this.progressText = '';
    try {
      const tasks: Promise<void>[] = [];
      if (this.hasPhysicsPwd) {
        tasks.push(this.loadPhysics());
      }
      tasks.push(this.loadOthers());
      await Promise.all(tasks);
    } catch (e) {
      this.errorText = '部分数据加载失败';
    }
    this.loading = false;
  }

  private async loadPhysics(): Promise<void> {
    try {
      const tgc: string = await ExperimentService.getInstance().getCasTgc();
      this.physics = await ExperimentService.getInstance().fetchSysjScheduleWithTgc(tgc, (week: number, total: number) => {
        this.progressText = '正在获取物理实验 ' + week.toString() + '/' + total.toString();
      });
    } catch (e) {
      this.physics = [];
    }
  }

  private async loadOthers(): Promise<void> {
    try {
      this.others = await ExperimentService.getInstance().fetchOtherExperimentsNoLogin();
    } catch (e) {
      this.others = [];
    }
  }

  private timeText(item: ExperimentData): string {
    if (item.timeRanges.length === 0) {
      return '时间待定';
    }
    const parts: string[] = [];
    for (const t of item.timeRanges) {
      parts.push(t.startTime + ' ~ ' + t.endTime);
    }
    return parts.join('；');
  }

  @Builder
  expCard(item: ExperimentData) {
    Column() {
      Row() {
        Text(item.name)
          .fontSize(15)
          .fontWeight(FontWeight.Medium)
          .fontColor('#182431')
          .layoutWeight(1)
          .maxLines(1)
          .textOverflow({ overflow: TextOverflow.Ellipsis })
        if (item.score.length > 0) {
          Text(item.score)
            .fontSize(13)
            .fontWeight(FontWeight.Bold)
            .fontColor('#3f5f90')
        }
      }
      .width('100%')
      Text('教室：' + (item.classroom.length > 0 ? item.classroom : '待定'))
        .fontSize(12)
        .fontColor('#667085')
        .margin({ top: 6 })
      Text('教师：' + (item.teacher.length > 0 ? item.teacher : '待定'))
        .fontSize(12)
        .fontColor('#667085')
        .margin({ top: 3 })
      Text(this.timeText(item))
        .fontSize(12)
        .fontColor('#667085')
        .margin({ top: 3 })
    }
    .alignItems(HorizontalAlign.Start)
    .width('100%')
    .padding(14)
    .backgroundColor('#f7f7ff')
    .borderRadius(12)
  }

  @Builder
  groupSection(title: string, list: ExperimentData[]) {
    if (list.length > 0) {
      Text(title + '（' + list.length.toString() + '）')
        .fontSize(14)
        .fontWeight(FontWeight.Bold)
        .fontColor('#3f5f90')
        .margin({ left: 16, top: 14, bottom: 6 })
      ForEach(list, (item: ExperimentData) => {
        Column() {
          this.expCard(item)
        }
        .margin({ left: 12, right: 12, bottom: 8 })
      }, (item: ExperimentData) => item.name + this.timeText(item))
    }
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
        Text('实验信息')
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
            ToastUtil.show('正在刷新实验信息...');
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
          Text(this.progressText.length > 0 ? this.progressText : '正在加载实验信息...')
            .fontSize(13)
            .fontColor('#667085')
            .margin({ top: 10 })
        }
        .width('100%')
        .layoutWeight(1)
        .justifyContent(FlexAlign.Center)
      } else if (this.physics.length === 0 && this.others.length === 0) {
        Column() {
          Text(this.errorText.length > 0 ? this.errorText :
            (this.hasPhysicsPwd ? '暂无实验数据' : '请在设置中填写物理实验密码以获取实验数据'))
            .fontSize(14)
            .fontColor('#667085')
            .textAlign(TextAlign.Center)
            .margin({ left: 24, right: 24 })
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
            this.groupSection('物理实验', this.physics)
            this.groupSection('其他实验', this.others)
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
