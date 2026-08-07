import { router } from '@kit.ArkUI';
import { SchoolCardService, PaidRecord } from '../services/SchoolCardService';
import { ToastUtil } from '../common/utils/ToastUtil';

/**
 * 校园卡流水信息（对标 Flutter SchoolCardWindow）：
 * 日期范围选择 + 商户/金额/时间表格（含收入/支出合计）。
 */
@Entry
@Component
struct SchoolCard {
  @State records: PaidRecord[] = [];
  @State loading: boolean = true;
  @State errorText: string = '';
  @State startDate: string = '';
  @State endDate: string = '';
  @State summary: string = '';
  @State showRangeDialog: boolean = false;
  @State pickerStart: Date = new Date();
  @State pickerEnd: Date = new Date();

  private service: SchoolCardService = SchoolCardService.getInstance();

  aboutToAppear(): void {
    const now: Date = new Date();
    const first: Date = new Date(now.getFullYear(), now.getMonth(), 1);
    this.startDate = this.dateStr(first);
    this.endDate = this.dateStr(now);
    this.pickerStart = first;
    this.pickerEnd = now;
    this.loadData();
  }

  private dateStr(d: Date): string {
    const m: string = (d.getMonth() + 1) < 10 ? '0' + (d.getMonth() + 1).toString() : (d.getMonth() + 1).toString();
    const day: string = d.getDate() < 10 ? '0' + d.getDate().toString() : d.getDate().toString();
    return d.getFullYear().toString() + '-' + m + '-' + day;
  }

  private async loadData(): Promise<void> {
    this.loading = true;
    this.errorText = '';
    try {
      this.records = await this.service.getPaidRecords(this.startDate, this.endDate);
      let sum: number = 0;
      for (const r of this.records) {
        const n: number = parseFloat(r.money);
        if (!isNaN(n)) {
          sum += n;
        }
      }
      if (sum < 0) {
        this.summary = '支出 ' + (sum * -1).toFixed(2) + ' 元';
      } else {
        this.summary = '收入 ' + sum.toFixed(2) + ' 元';
      }
    } catch (e) {
      this.errorText = '加载失败，请检查网络或登录状态';
    }
    this.loading = false;
  }

  private openRangeDialog(): void {
    this.pickerStart = new Date(this.startDate + 'T00:00:00');
    this.pickerEnd = new Date(this.endDate + 'T00:00:00');
    this.showRangeDialog = true;
  }

  private confirmRange(): void {
    if (this.pickerStart.getTime() > this.pickerEnd.getTime()) {
      ToastUtil.show('开始日期不能晚于结束日期');
      return;
    }
    this.startDate = this.dateStr(this.pickerStart);
    this.endDate = this.dateStr(this.pickerEnd);
    this.showRangeDialog = false;
    this.loadData();
  }

  @Builder
  datePicker(label: string, selected: Date, onChange: (d: DatePickerResult) => void) {
    Column() {
      Text(label)
        .fontSize(14)
        .fontWeight(FontWeight.Medium)
        .fontColor('#3f5f90')
        .width('100%')
      DatePicker({
        start: new Date(2020, 0, 1),
        end: new Date(2035, 11, 31),
        selected: selected
      })
        .height(120)
        .width('100%')
        .onChange((value: DatePickerResult) => {
          onChange(value);
        })
    }
    .width('100%')
  }

  @Builder
  rangeDialog() {
    Column() {
      Text('选择日期')
        .fontSize(16)
        .fontWeight(FontWeight.Bold)
        .fontColor('#182431')
      this.datePicker('开始日期', this.pickerStart, (v: DatePickerResult) => {
        this.pickerStart = new Date(v.year ?? 2020, (v.month ?? 1) - 1, v.day ?? 1);
      })
      this.datePicker('结束日期', this.pickerEnd, (v: DatePickerResult) => {
        this.pickerEnd = new Date(v.year ?? 2020, (v.month ?? 1) - 1, v.day ?? 1);
      })
      Row() {
        Button('取消')
          .width(96)
          .height(36)
          .fontSize(14)
          .backgroundColor('#E5E8EA')
          .fontColor('#182431')
          .onClick(() => {
            this.showRangeDialog = false;
          })
        Button('确定')
          .width(96)
          .height(36)
          .fontSize(14)
          .backgroundColor('#3f5f90')
          .fontColor('#ffffff')
          .margin({ left: 12 })
          .onClick(() => {
            this.confirmRange();
          })
      }
      .margin({ top: 12 })
    }
    .width('86%')
    .padding(20)
    .backgroundColor('#ffffff')
    .borderRadius(16)
  }

  @Builder
  tableHeader() {
    Row() {
      Text('商户名称')
        .fontSize(15)
        .fontWeight(FontWeight.Medium)
        .fontColor('#182431')
        .textAlign(TextAlign.Center)
        .layoutWeight(3)
      Text('金额')
        .fontSize(15)
        .fontWeight(FontWeight.Medium)
        .fontColor('#182431')
        .textAlign(TextAlign.Center)
        .layoutWeight(2)
      Text('时间(共' + this.summary + ')')
        .fontSize(15)
        .fontWeight(FontWeight.Medium)
        .fontColor('#182431')
        .textAlign(TextAlign.Center)
        .layoutWeight(4)
    }
    .width('100%')
    .padding({ top: 10, bottom: 10 })
  }

  @Builder
  recordRow(item: PaidRecord) {
    Row() {
      Text(item.place)
        .fontSize(14)
        .fontColor('#182431')
        .textAlign(TextAlign.Center)
        .layoutWeight(3)
        .maxLines(1)
        .textOverflow({ overflow: TextOverflow.Ellipsis })
      Text(item.money)
        .fontSize(14)
        .fontColor('#182431')
        .textAlign(TextAlign.Center)
        .layoutWeight(2)
      Text(item.date)
        .fontSize(14)
        .fontColor('#182431')
        .textAlign(TextAlign.Center)
        .layoutWeight(4)
    }
    .width('100%')
    .padding({ top: 10, bottom: 10 })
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
          Text('校园卡流水信息')
            .fontSize(17)
            .fontWeight(FontWeight.Medium)
            .fontColor('#182431')
            .margin({ left: 12 })
        }
        .width('100%')
        .height(48)
        .padding({ left: 14, right: 14 })
        .backgroundColor('#ffffff')

        Button('选择日期：从 ' + this.startDate + ' 到 ' + this.endDate)
          .width('100%')
          .height(42)
          .fontSize(14)
          .backgroundColor('#f7f7ff')
          .fontColor('#3f5f90')
          .margin({ left: 16, right: 16, top: 8 })
          .onClick(() => {
            this.openRangeDialog();
          })

        if (this.loading) {
          Column() {
            LoadingProgress()
              .width(32)
              .height(32)
              .color('#3f5f90')
            Text('正在获取流水...')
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
            Button('重新加载')
              .fontSize(14)
              .height(38)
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
            Text('未查询到记录，请修改日期后重试')
              .fontSize(14)
              .fontColor('#667085')
              .textAlign(TextAlign.Center)
              .padding({ left: 20, right: 20 })
          }
          .width('100%')
          .layoutWeight(1)
          .justifyContent(FlexAlign.Center)
        } else {
          Column() {
            this.tableHeader()
            Divider().color('#E8E8E8').strokeWidth(1)
            List() {
              ForEach(this.records, (item: PaidRecord) => {
                ListItem() {
                  this.recordRow(item)
                }
              }, (item: PaidRecord) => item.date + item.place + item.money)
            }
            .width('100%')
            .layoutWeight(1)
            .scrollBar(BarState.Off)
            .divider({ strokeWidth: 1, color: '#E8E8E8' })
          }
          .width('100%')
          .layoutWeight(1)
          .padding({ left: 8, right: 8 })
        }
      }
      .width('100%')
      .height('100%')
      .backgroundColor('#fefefe')

      if (this.showRangeDialog) {
        Stack({ alignContent: Alignment.Center }) {
          Column()
            .width('100%')
            .height('100%')
            .backgroundColor(0x66000000)
            .onClick(() => {
              this.showRangeDialog = false;
            })
          this.rangeDialog()
        }
        .width('100%')
        .height('100%')
      }
    }
    .width('100%')
    .height('100%')
  }
}
