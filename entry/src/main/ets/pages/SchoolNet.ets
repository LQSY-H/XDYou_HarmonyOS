import { router } from '@kit.ArkUI';
import { SchoolnetService, ZfwUsageData, ZfwIpEntry } from '../services/SchoolnetService';
import { PreferenceUtil } from '../common/database/PreferenceUtil';
import { ToastUtil } from '../common/utils/ToastUtil';

/**
 * 校园网使用详情（对标 Flutter NetworkCardWindow）：
 * Tab1 一站式账号：账户概览 + 在线设备列表
 * Tab2 当前登录：账户概览 + 流量使用情况（进度条 + 已用/剩余/总量）
 */
@Entry
@Component
struct SchoolNet {
  @State currentTabIndex: number = 0;  // 0 = 当前登录（默认先看），1 = 一站式账号

  // Tab1 一站式账号
  @State usage: ZfwUsageData | null = null;
  @State usageLoading: boolean = true;
  @State usageError: string = '';

  // Tab2 当前登录
  @State info: Record<string, string | number> = {};
  @State infoLoading: boolean = true;
  @State infoError: string = '';

  aboutToAppear(): void {
    this.loadUsage();
    this.loadInfo();
  }

  private async loadUsage(): Promise<void> {
    this.usageLoading = true;
    this.usageError = '';
    try {
      this.usage = await SchoolnetService.getInstance().getZfwUsage();
    } catch (e) {
      this.usageError = '获取失败，请检查网络或密码设置';
    }
    this.usageLoading = false;
  }

  private async loadInfo(): Promise<void> {
    this.infoLoading = true;
    this.infoError = '';
    try {
      this.info = await SchoolnetService.getInstance().getCurrentOnlineInfo();
      const err: string = String(this.info['error'] ?? this.info['res'] ?? '');
      if (err.indexOf('not_online') >= 0) {
        this.infoError = '非校园网';
      }
    } catch (e) {
      this.infoError = '获取失败，请检查网络';
    }
    this.infoLoading = false;
  }

  private formatBytes(n: number): string {
    if (n <= 0) {
      return '0 B';
    }
    if (n >= 1024 * 1024 * 1024) {
      return (n / (1024 * 1024 * 1024)).toFixed(2) + ' GB';
    }
    if (n >= 1024 * 1024) {
      return (n / (1024 * 1024)).toFixed(2) + ' MB';
    }
    if (n >= 1024) {
      return (n / 1024).toFixed(2) + ' KB';
    }
    return n.toString() + ' B';
  }

  private numOf(key: string): number {
    const v: string | number | undefined = this.info[key];
    if (v === undefined) {
      return 0;
    }
    const n: number = typeof v === 'number' ? v : parseFloat(String(v));
    return isNaN(n) ? 0 : n;
  }

  private usedBytes(): number {
    const s: number = this.numOf('sum_bytes');
    return s > 0 ? s : this.numOf('sum_flow');
  }

  private remainBytes(): number {
    const r: number = this.numOf('remain_bytes');
    return r > 0 ? r : this.numOf('remain_flow');
  }

  private usedPercent(): number {
    const sum: number = this.usedBytes();
    const remain: number = this.remainBytes();
    const total: number = sum + remain;
    return total > 0 ? (sum / total) * 100 : 0;
  }

  @Builder
  noticeBox(text: string) {
    Text(text)
      .fontSize(14)
      .fontColor('#E65100')
      .lineHeight(20)
      .width('100%')
      .padding(16)
      .backgroundColor('#FFF3E0')
      .borderRadius(12)
      .border({ width: 1, color: '#FFCC80' })
  }

  @Builder
  infoItem(label: string, value: string, color: string) {
    Row() {
      Text(label + '：')
        .fontSize(16)
        .fontColor('#757575')
      Text(value)
        .fontSize(16)
        .fontWeight(FontWeight.Bold)
        .fontColor(color)
        .layoutWeight(1)
    }
    .width('100%')
    .padding({ left: 12, right: 12, top: 8, bottom: 8 })
  }

  @Builder
  netDataRow(label: string, value: string, color: string) {
    Row() {
      Text(label)
        .fontSize(16)
        .fontColor('#444444')
        .layoutWeight(1)
      Text(value)
        .fontSize(16)
        .fontWeight(FontWeight.Bold)
        .fontColor(color)
        .padding({ left: 12, right: 12, top: 6, bottom: 6 })
        .backgroundColor('#' + '1A' + color.substring(1))
        .borderRadius(20)
    }
    .width('100%')
    .padding({ top: 4, bottom: 4 })
  }

  @Builder
  usageTab() {
    Column() {
      if (this.usageLoading) {
        Column() {
          LoadingProgress()
            .width(32)
            .height(32)
            .color('#3f5f90')
          Text('正在获取校园网信息')
            .fontSize(13)
            .fontColor('#667085')
            .margin({ top: 10 })
        }
        .width('100%')
        .padding({ top: 40 })
      } else if (this.usageError.length > 0 || this.usage === null) {
        Column() {
          Text(this.usageError.length > 0 ? this.usageError : '暂无数据')
            .fontSize(14)
            .fontColor('#667085')
          Button('重新加载')
            .fontSize(14)
            .height(38)
            .backgroundColor('#3f5f90')
            .fontColor('#ffffff')
            .margin({ top: 14 })
            .onClick(() => {
              this.loadUsage();
            })
        }
        .width('100%')
        .padding({ top: 40 })
      } else {
        Scroll() {
          Column() {
            this.noticeBox('这是登录到 PDA 账户的校园网信息\n\n注意: 流量计费采用GB单位（1000进制）\n\n如果没有看到信息，请访问 zfw.xidian.edu.cn 重置网络密码')

            Column() {
              Row() {
                Text('账户概览')
                  .fontSize(16)
                  .fontWeight(FontWeight.Bold)
                  .fontColor('#ffffff')
                  .padding({ left: 12, right: 12, top: 10, bottom: 10 })
              }
              .width('100%')
              .backgroundColor('#3f5f90')
              this.infoItem('账号', PreferenceUtil.getString('ids_account'), '#3f5f90')
              this.infoItem('已使用流量', this.usage.usedFlow.length > 0 ? this.usage.usedFlow : '—', '#2e7d32')
              this.infoItem('余额', this.usage.remainFlow.length > 0 ? this.usage.remainFlow : '—', '#2e7d32')
            }
            .width('100%')
            .backgroundColor('#ffffff')
            .borderRadius(12)
            .clip(true)
            .margin({ top: 8 })

            if (this.usage.ipList.length > 0) {
              Column() {
                Row() {
                  Text('在线设备IP')
                    .fontSize(13)
                    .fontWeight(FontWeight.Bold)
                    .fontColor('#ffffff')
                    .textAlign(TextAlign.Center)
                    .layoutWeight(3)
                  Text('上线时间')
                    .fontSize(13)
                    .fontWeight(FontWeight.Bold)
                    .fontColor('#ffffff')
                    .textAlign(TextAlign.Center)
                    .layoutWeight(4)
                  Text('流量用量')
                    .fontSize(13)
                    .fontWeight(FontWeight.Bold)
                    .fontColor('#ffffff')
                    .textAlign(TextAlign.Center)
                    .layoutWeight(3)
                }
                .width('100%')
                .padding({ top: 10, bottom: 10 })
                .backgroundColor('#3f5f90')

                ForEach(this.usage.ipList, (d: ZfwIpEntry) => {
                  Row() {
                    Text(d.ip)
                      .fontSize(14)
                      .textAlign(TextAlign.Center)
                      .layoutWeight(3)
                    Text(d.onlineTime)
                      .fontSize(14)
                      .textAlign(TextAlign.Center)
                      .layoutWeight(4)
                    Text(d.usedFlow)
                      .fontSize(14)
                      .textAlign(TextAlign.Center)
                      .layoutWeight(3)
                  }
                  .width('100%')
                  .padding({ top: 10, bottom: 10 })
                  .border({ width: { bottom: 1 }, color: '#E8E8E8' })
                }, (d: ZfwIpEntry) => d.ip + d.onlineTime)
              }
              .width('100%')
              .backgroundColor('#ffffff')
              .borderRadius(12)
              .clip(true)
              .margin({ top: 8 })
            }

            Button('刷新')
              .width('100%')
              .height(44)
              .fontSize(16)
              .backgroundColor('#3f5f90')
              .fontColor('#ffffff')
              .margin({ top: 16 })
              .onClick(() => {
                this.loadUsage();
                ToastUtil.show('正在获取校园网信息');
              })
            Blank().height(20)
          }
          .width('100%')
          .padding({ top: 24, left: 12, right: 12 })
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
  currentTab() {
    Column() {
      if (this.infoLoading) {
        Column() {
          LoadingProgress()
            .width(32)
            .height(32)
            .color('#3f5f90')
          Text('正在获取校园网信息')
            .fontSize(13)
            .fontColor('#667085')
            .margin({ top: 10 })
        }
        .width('100%')
        .padding({ top: 40 })
      } else if (this.infoError.length > 0) {
        Column() {
          Text(this.infoError)
            .fontSize(14)
            .fontColor('#667085')
          Button('重新加载')
            .fontSize(14)
            .height(38)
            .backgroundColor('#3f5f90')
            .fontColor('#ffffff')
            .margin({ top: 14 })
            .onClick(() => {
              this.loadInfo();
            })
        }
        .width('100%')
        .padding({ top: 40 })
      } else {
        Scroll() {
          Column() {
            this.noticeBox('这是您正在使用中校园网的信息，可能和您登录 PDA 的信息不一致\n\n注意: 流量计费采用GB单位（1000进制）')

            Column() {
              Row() {
                Text('账户概览')
                  .fontSize(16)
                  .fontWeight(FontWeight.Bold)
                  .fontColor('#ffffff')
                  .padding({ left: 12, right: 12, top: 10, bottom: 10 })
              }
              .width('100%')
              .backgroundColor('#3f5f90')
              this.infoItem('账号', String(this.info['user_name'] ?? '—'), '#3f5f90')
              this.infoItem('套餐类型', String(this.info['products_name'] ?? '—'), '#2e7d32')
              this.infoItem('余额', this.numOf('user_balance') > 0 ? '¥' + (this.numOf('user_balance') / 100).toFixed(2) : '—', '#2e7d32')
            }
            .width('100%')
            .backgroundColor('#ffffff')
            .borderRadius(12)
            .clip(true)
            .margin({ top: 8 })

            Column() {
              Row() {
                Text('流量使用情况')
                  .fontSize(16)
                  .fontWeight(FontWeight.Bold)
                  .fontColor('#ffffff')
                  .padding({ left: 12, right: 12, top: 10, bottom: 10 })
              }
              .width('100%')
              .backgroundColor('#3f5f90')
              Progress({ value: this.usedPercent(), total: 100, type: ProgressType.Linear })
                .width('100%')
                .height(6)
                .color('#3f5f90')
                .margin({ left: 12, right: 12, top: 12 })
              Text('已使用 ' + this.usedPercent().toFixed(1) + '%')
                .fontSize(13)
                .fontColor('#444444')
                  .textAlign(TextAlign.End)
                .width('100%')
                .padding({ left: 12, right: 12, top: 4 })
              Column() {
                this.netDataRow('已使用流量', this.formatBytes(this.usedBytes()), '#ff5252')
                this.netDataRow('剩余流量', this.formatBytes(this.remainBytes()), '#2e7d32')
                this.netDataRow('总流量', this.formatBytes(this.usedBytes() + this.remainBytes()), '#3f5f90')
              }
              .width('100%')
              .padding({ left: 12, right: 12, top: 8, bottom: 12 })
            }
            .width('100%')
            .backgroundColor('#ffffff')
            .borderRadius(12)
            .clip(true)
            .margin({ top: 8 })

            Button('刷新')
              .width('100%')
              .height(44)
              .fontSize(16)
              .backgroundColor('#3f5f90')
              .fontColor('#ffffff')
              .margin({ top: 16 })
              .onClick(() => {
                this.loadInfo();
                ToastUtil.show('正在获取校园网信息');
              })
            Blank().height(20)
          }
          .width('100%')
          .padding({ top: 24, left: 12, right: 12 })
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
        Text('校园网使用详情')
          .fontSize(17)
          .fontWeight(FontWeight.Medium)
          .fontColor('#182431')
          .margin({ left: 12 })
      }
      .width('100%')
      .height(48)
      .padding({ left: 14, right: 14 })
      .backgroundColor('#ffffff')

      // 顶部选项（替代 Tabs，避免 TabContent 垂直居中问题）
      Row() {
        Text('当前登录')
          .fontSize(15)
          .fontColor(this.currentTabIndex === 0 ? '#ffffff' : '#182431')
          .fontWeight(this.currentTabIndex === 0 ? FontWeight.Bold : FontWeight.Normal)
          .padding({ left: 16, right: 16, top: 8, bottom: 8 })
          .backgroundColor(this.currentTabIndex === 0 ? '#3f5f90' : '#f7f7ff')
          .borderRadius(16)
          .onClick(() => {
            this.currentTabIndex = 0;
          })
        Text('一站式账号')
          .fontSize(15)
          .fontColor(this.currentTabIndex === 1 ? '#ffffff' : '#182431')
          .fontWeight(this.currentTabIndex === 1 ? FontWeight.Bold : FontWeight.Normal)
          .padding({ left: 16, right: 16, top: 8, bottom: 8 })
          .backgroundColor(this.currentTabIndex === 1 ? '#3f5f90' : '#f7f7ff')
          .borderRadius(16)
          .margin({ left: 8 })
          .onClick(() => {
            this.currentTabIndex = 1;
          })
      }
      .width('100%')
      .padding({ left: 12, right: 12, top: 8, bottom: 4 })
      .backgroundColor('#ffffff')

      if (this.currentTabIndex === 0) {
        this.currentTab()
      } else {
        this.usageTab()
      }
    }
    .width('100%')
    .height('100%')
    .backgroundColor('#fefefe')
  }
}
