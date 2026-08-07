import { router } from '@kit.ArkUI';
import { ElectricityService, ElecFullBundle, ElecDailyItem } from '../services/ElectricityService';
import { ToastUtil } from '../common/utils/ToastUtil';

/**
 * 水电查询页：电费余量、水费读数与每日用电记录。
 */
@Entry
@Component
struct Electricity {
  @State bundle: ElecFullBundle | null = null;
  @State loading: boolean = true;
  @State errorText: string = '';

  aboutToAppear(): void {
    this.loadData();
  }

  private async loadData(): Promise<void> {
    this.loading = true;
    this.errorText = '';
    this.bundle = null;
    try {
      this.bundle = await ElectricityService.fetchFullEnergyInfo();
    } catch (e) {
      this.errorText = '加载失败，请检查网络或登录状态';
    }
    this.loading = false;
  }

  private bundleSafe(): ElecFullBundle {
    const b: ElecFullBundle | null = this.bundle;
    if (b !== null && b !== undefined) {
      return b;
    }
    const e: ElecFullBundle = {
      result: {
        remain: '—', metID: '', nodeID: '', date: '',
        waterRemain: '—', waterMetID: '', waterDate: '',
        daily: [], waterDaily: []
      },
      apiHeaders: {}
    };
    return e;
  }

  @Builder
  bigCard(title: string, value: string, unit: string, sub: string, color: string) {
    Column() {
      Row() {
        Text(title)
          .fontSize(13)
          .fontColor('#667085')
        Blank()
        Text(sub)
          .fontSize(11)
          .fontColor('#99A2AF')
      }
      .width('100%')
      Row() {
        Text(value)
          .fontSize(34)
          .fontWeight(FontWeight.Bold)
          .fontColor(color)
        Text(unit)
          .fontSize(14)
          .fontColor('#667085')
          .margin({ left: 6, bottom: 6 })
      }
      .width('100%')
      .margin({ top: 8 })
    }
    .alignItems(HorizontalAlign.Start)
    .width('100%')
    .height(104)
    .padding(16)
    .backgroundColor('#f7f7ff')
    .borderRadius(14)
  }

  @Builder
  dailyRow(item: ElecDailyItem) {
    Row() {
      Column() {
        Text(item.date)
          .fontSize(14)
          .fontColor('#182431')
        Text('上次抄读 ' + item.prevDate)
          .fontSize(11)
          .fontColor('#99A2AF')
          .margin({ top: 3 })
      }
      .alignItems(HorizontalAlign.Start)
      .layoutWeight(1)
      Text(item.use + ' kWh')
        .fontSize(15)
        .fontWeight(FontWeight.Medium)
        .fontColor('#3f5f90')
    }
    .width('100%')
    .height(54)
    .padding({ left: 14, right: 14 })
    .backgroundColor('#f7f7ff')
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
        Text('水电查询')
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
            ToastUtil.show('正在刷新水电数据...');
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
          Text('正在加载水电数据...')
            .fontSize(13)
            .fontColor('#667085')
            .margin({ top: 10 })
        }
        .width('100%')
        .layoutWeight(1)
        .justifyContent(FlexAlign.Center)
      } else if (this.errorText.length > 0 || this.bundle === null || this.bundle === undefined) {
        Column() {
          Text(this.errorText.length > 0 ? this.errorText : '暂无数据')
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
            Column() {
              this.bigCard('电费余量', this.bundleSafe().result.remain, 'kWh',
                '抄表 ' + this.bundleSafe().result.date, '#3f5f90')
            }
            .margin({ left: 12, right: 12, top: 12 })
            Column() {
              this.bigCard('水费读数', this.bundleSafe().result.waterRemain, '',
                '抄表 ' + this.bundleSafe().result.waterDate, '#59a14f')
            }
            .margin({ left: 12, right: 12, top: 10 })

            if (this.bundleSafe().result.daily.length > 0) {
              Text('每日用电')
                .fontSize(14)
                .fontWeight(FontWeight.Bold)
                .fontColor('#3f5f90')
                .margin({ left: 16, top: 14, bottom: 6 })
              Column() {
                ForEach(this.bundleSafe().result.daily, (item: ElecDailyItem) => {
                  this.dailyRow(item)
                  if (this.bundleSafe().result.daily.indexOf(item) < this.bundleSafe().result.daily.length - 1) {
                    Divider().color('#E8E8E8').strokeWidth(0.5).margin({ left: 14, right: 14 })
                  }
                }, (item: ElecDailyItem) => item.date)
              }
              .borderRadius(14)
              .clip(true)
              .margin({ left: 12, right: 12 })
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
    .height('100%')
    .backgroundColor('#fefefe')
  }
}
