import { router } from '@kit.ArkUI';
import { EmptyClassroomService } from '../services/EmptyClassroomService';
import { BuildingInfo, EmptyClassroomItem } from '../services/Models';
import { PreferenceUtil } from '../common/database/PreferenceUtil';

const PRIMARY: string = '#3f5f90';
const TEXT_DARK: string = '#182431';
const PAGE_BG: string = '#fefefe';
const BORDER_COLOR: string = '#D9DDE3';
const WEEK_LABELS: string[] = ['一', '二', '三', '四', '五', '六', '日'];
const ITEM_H: number = 56;
const DIALOG_LIST_H: number = 360;

function range(n: number): number[] {
  const arr: number[] = [];
  for (let i: number = 1; i <= n; i++) {
    arr.push(i);
  }
  return arr;
}

function daysInMonth(y: number, m: number): number {
  return new Date(y, m + 1, 0).getDate();
}

/**
 * 空闲教室（对齐 Flutter EmptyClassroomWindow / EmptyClassroomSearchWindow）：
 * 搜索框 + 日期选择（日历弹窗）+ 教学楼选择（自动滚动到当前项）+ 占用/空闲图例 +
 * 房间行（教室名 + 1-4 / 5-8 / 9-11 三组节次方块）。
 */
@Entry
@Component
struct EmptyClassroom {
  @State buildings: BuildingInfo[] = [];
  @State chosenBuilding: string = '';
  @State chosenBuildingName: string = '';
  @State date: Date = new Date();
  @State searchText: string = '';
  @State rooms: EmptyClassroomItem[] = [];
  @State loading: boolean = true;
  @State errorText: string = '';
  @State showBuildingDialog: boolean = false;
  @State showDateDialog: boolean = false;
  // 日历状态
  @State calYear: number = new Date().getFullYear();
  @State calMonth: number = new Date().getMonth();
  @State calPending: Date = new Date();

  private buildingScroller: Scroller = new Scroller();

  aboutToAppear(): void {
    const saved: string = PreferenceUtil.getString('empty_classroom_last');
    this.chosenBuilding = saved;
    this.loadBuildings();
  }

  private dateStr(d: Date): string {
    const m: string = (d.getMonth() + 1) < 10 ? '0' + (d.getMonth() + 1).toString() : (d.getMonth() + 1).toString();
    const day: string = d.getDate() < 10 ? '0' + d.getDate().toString() : d.getDate().toString();
    return d.getFullYear().toString() + '-' + m + '-' + day;
  }

  private async loadBuildings(): Promise<void> {
    this.loading = true;
    this.errorText = '';
    try {
      this.buildings = await EmptyClassroomService.getInstance().getEmptyClassroomBuildings();
      if (this.buildings.length === 0) {
        this.errorText = '未获取到教学楼数据';
        this.loading = false;
        return;
      }
      let found: boolean = false;
      for (const b of this.buildings) {
        if (b.code === this.chosenBuilding) {
          found = true;
          this.chosenBuildingName = b.name;
          break;
        }
      }
      if (!found) {
        this.chosenBuilding = this.buildings[0].code;
        this.chosenBuildingName = this.buildings[0].name;
      }
      await this.search();
    } catch (e) {
      this.errorText = '加载失败，请检查网络或登录状态';
      this.loading = false;
    }
  }

  private async search(): Promise<void> {
    if (this.chosenBuilding.length === 0) {
      return;
    }
    this.loading = true;
    this.errorText = '';
    try {
      const body: string = await EmptyClassroomService.getInstance()
        .searchEmptyClassroomsByDate(this.chosenBuilding, this.date);
      this.rooms = EmptyClassroomService.extractEmptyClassrooms(body);
    } catch (e) {
      this.errorText = '查询失败，请重试';
    }
    this.loading = false;
  }

  private filtered(): EmptyClassroomItem[] {
    const kw: string = this.searchText.trim();
    if (kw.length === 0) {
      return this.rooms;
    }
    const list: EmptyClassroomItem[] = [];
    for (const r of this.rooms) {
      if (r.name.indexOf(kw) >= 0) {
        list.push(r);
      }
    }
    return list;
  }

  private chooseBuilding(b: BuildingInfo): void {
    this.chosenBuilding = b.code;
    this.chosenBuildingName = b.name;
    PreferenceUtil.putString('empty_classroom_last', b.code);
    this.showBuildingDialog = false;
    this.search();
  }

  private openBuildingDialog(): void {
    this.showBuildingDialog = true;
    // 打开后自动滚动到当前选择的教学楼并居中（对齐 Flutter _scrollToSelectedItem）
    setTimeout(() => {
      let idx: number = 0;
      for (let i: number = 0; i < this.buildings.length; i++) {
        if (this.buildings[i].code === this.chosenBuilding) {
          idx = i;
          break;
        }
      }
      const maxScroll: number = Math.max(0, this.buildings.length * ITEM_H - DIALOG_LIST_H);
      let target: number = idx * ITEM_H - DIALOG_LIST_H / 2 + ITEM_H / 2;
      target = Math.max(0, Math.min(target, maxScroll));
      try {
        this.buildingScroller.scrollTo({
          xOffset: 0,
          yOffset: target,
          animation: { duration: 500, curve: Curve.EaseInOut }
        });
      } catch (e) {
      }
    }, 200);
  }

  private openDateDialog(): void {
    this.calYear = this.date.getFullYear();
    this.calMonth = this.date.getMonth();
    this.calPending = new Date(this.date.getFullYear(), this.date.getMonth(), this.date.getDate());
    this.showDateDialog = true;
  }

  private prevMonth(): void {
    let m: number = this.calMonth - 1;
    let y: number = this.calYear;
    if (m < 0) {
      m = 11;
      y--;
    }
    this.calYear = y;
    this.calMonth = m;
  }

  private nextMonth(): void {
    let m: number = this.calMonth + 1;
    let y: number = this.calYear;
    if (m > 11) {
      m = 0;
      y++;
    }
    this.calYear = y;
    this.calMonth = m;
  }

  private calendarCells(): number[] {
    const dim: number = daysInMonth(this.calYear, this.calMonth);
    const firstDow: number = new Date(this.calYear, this.calMonth, 1).getDay();
    const offset: number = firstDow === 0 ? 6 : firstDow - 1;
    const cells: number[] = [];
    for (let i: number = 0; i < 42; i++) {
      const d: number = i - offset + 1;
      cells.push((d >= 1 && d <= dim) ? d : 0);
    }
    return cells;
  }

  private isToday(y: number, m: number, d: number): boolean {
    const now: Date = new Date();
    return now.getFullYear() === y && now.getMonth() === m && now.getDate() === d;
  }

  private isSelected(y: number, m: number, d: number): boolean {
    return this.calPending.getFullYear() === y && this.calPending.getMonth() === m
      && this.calPending.getDate() === d;
  }

  private calTextColor(day: number): string {
    if (this.isSelected(this.calYear, this.calMonth, day)) {
      return '#ffffff';
    }
    if (this.isToday(this.calYear, this.calMonth, day)) {
      return PRIMARY;
    }
    return TEXT_DARK;
  }

  private pickDay(day: number): void {
    this.calPending = new Date(this.calYear, this.calMonth, day);
  }

  private confirmDate(): void {
    this.date = this.calPending;
    this.showDateDialog = false;
    this.search();
  }

  // 占用 = isUsed[i] = true（对齐 Flutter：JC 字段含 "1_" 表示该节被占用）
  @Builder
  secIcon(occupied: boolean, num: number) {
    Stack({ alignContent: Alignment.Center }) {
      Column()
        .width(20)
        .height(20)
        .backgroundColor(occupied ? PRIMARY : '#00000000')
        .borderRadius(6)
        .border({ width: 1, color: PRIMARY })
      Text(num.toString())
        .fontSize(14)
        .fontWeight(FontWeight.Medium)
        .fontColor(occupied ? '#ffffff' : PRIMARY)
    }
    .width(20)
    .height(20)
  }

  @Builder
  legendIcon(occupied: boolean) {
    Column()
      .width(20)
      .height(20)
      .backgroundColor(occupied ? PRIMARY : '#00000000')
      .borderRadius(6)
      .border({ width: 1, color: PRIMARY })
  }

  @Builder
  roomRow(item: EmptyClassroomItem) {
    Row() {
      Text(item.name)
        .fontSize(14)
        .fontColor(TEXT_DARK)
        .textAlign(TextAlign.Center)
        .maxLines(2)
        .textOverflow({ overflow: TextOverflow.Ellipsis })
        .layoutWeight(3)
      Row({ space: 4 }) {
        ForEach(range(4), (i: number) => {
          this.secIcon(item.isUsed[i - 1], i)
        }, (i: number) => 'a' + i.toString())
      }
      .layoutWeight(4)
      .justifyContent(FlexAlign.Center)
      Row({ space: 4 }) {
        ForEach(range(4), (i: number) => {
          this.secIcon(item.isUsed[i + 3], i + 4)
        }, (i: number) => 'b' + i.toString())
      }
      .layoutWeight(4)
      .justifyContent(FlexAlign.Center)
      Row({ space: 4 }) {
        ForEach(range(3), (i: number) => {
          this.secIcon(item.isUsed[i + 7], i + 8)
        }, (i: number) => 'c' + i.toString())
      }
      .layoutWeight(3)
      .justifyContent(FlexAlign.Center)
    }
    .width('100%')
    .padding({ top: 6, bottom: 6, left: 4, right: 4 })
  }

  @Builder
  buildingDialog() {
    List({ space: 0, scroller: this.buildingScroller }) {
      ForEach(this.buildings, (b: BuildingInfo) => {
        ListItem() {
          Row() {
            Text(b.name)
              .fontSize(15)
              .fontColor(TEXT_DARK)
              .layoutWeight(1)
            if (b.code === this.chosenBuilding) {
              Circle()
                .width(18)
                .height(18)
                .fill(PRIMARY)
            } else {
              Circle()
                .width(18)
                .height(18)
                .fill('#ffffff')
                .stroke(PRIMARY)
                .strokeWidth(2)
            }
          }
          .width('100%')
          .height(ITEM_H)
          .padding({ left: 20, right: 20 })
          .onClick(() => {
            this.chooseBuilding(b);
          })
        }
      }, (b: BuildingInfo) => b.code)
    }
    .width('88%')
    .height(DIALOG_LIST_H)
    .scrollBar(BarState.Off)
    .backgroundColor('#ffffff')
    .borderRadius(16)
    .constraintSize({ maxWidth: 460 })
  }

  @Builder
  dateDialog() {
    Column() {
      // 月份切换
      Row() {
        Text('‹')
          .fontSize(22)
          .fontColor(PRIMARY)
          .padding({ left: 12, right: 12 })
          .onClick(() => {
            this.prevMonth();
          })
        Text(this.calYear.toString() + '年' + (this.calMonth + 1).toString() + '月')
          .fontSize(16)
          .fontWeight(FontWeight.Medium)
          .fontColor(TEXT_DARK)
          .layoutWeight(1)
          .textAlign(TextAlign.Center)
        Text('›')
          .fontSize(22)
          .fontColor(PRIMARY)
          .padding({ left: 12, right: 12 })
          .onClick(() => {
            this.nextMonth();
          })
      }
      .width('100%')
      .height(48)

      // 星期表头
      Row() {
        ForEach(WEEK_LABELS, (w: string) => {
          Text(w)
            .fontSize(13)
            .fontColor('#8A8F99')
            .layoutWeight(1)
            .textAlign(TextAlign.Center)
        }, (w: string) => w)
      }
      .width('100%')
      .height(28)

      // 日期网格（周一为一列，对齐 Flutter 日历）
      Grid() {
        ForEach(this.calendarCells(), (day: number, idx: number) => {
          GridItem() {
            if (day > 0) {
              Column() {
                Column() {
                  Text(day.toString())
                    .fontSize(15)
                    .fontColor(this.calTextColor(day))
                    .fontWeight(this.isSelected(this.calYear, this.calMonth, day)
                      ? FontWeight.Bold : FontWeight.Normal)
                }
                .width(34)
                .height(34)
                .borderRadius(17)
                .backgroundColor(this.isSelected(this.calYear, this.calMonth, day)
                  ? PRIMARY : '#00000000')
                .border({
                  width: (!this.isSelected(this.calYear, this.calMonth, day)
                    && this.isToday(this.calYear, this.calMonth, day)) ? 1 : 0,
                  color: PRIMARY
                })
                .justifyContent(FlexAlign.Center)
                .alignItems(HorizontalAlign.Center)
                .onClick(() => {
                  this.pickDay(day);
                })
              }
              .width('100%')
              .height('100%')
              .justifyContent(FlexAlign.Center)
            }
          }
        }, (day: number, idx: number) => 'd' + idx.toString())
      }
      .columnsTemplate('1fr 1fr 1fr 1fr 1fr 1fr 1fr')
      .rowsTemplate('1fr 1fr 1fr 1fr 1fr 1fr')
      .width('100%')
      .layoutWeight(1)
      .scrollBar(BarState.Off)

      // 操作按钮
      Row() {
        Blank()
        Text('取消')
          .fontSize(15)
          .fontColor(PRIMARY)
          .padding({ left: 16, right: 16, top: 8, bottom: 8 })
          .onClick(() => {
            this.showDateDialog = false;
          })
        Text('确定')
          .fontSize(15)
          .fontColor(PRIMARY)
          .fontWeight(FontWeight.Bold)
          .padding({ left: 16, right: 16, top: 8, bottom: 8 })
          .onClick(() => {
            this.confirmDate();
          })
      }
      .width('100%')
      .height(48)
    }
    .width('92%')
    .constraintSize({ maxWidth: 325 })
    .height(400)
    .padding({ left: 8, right: 8, top: 8, bottom: 4 })
    .backgroundColor('#ffffff')
    .borderRadius(16)
  }

  build() {
    Stack() {
      Column() {
        // 顶部导航
        Row() {
          Image($r('app.media.back'))
            .width(22)
            .height(22)
            .objectFit(ImageFit.Contain)
            .onClick(() => {
              router.back();
            })
          Text('空闲教室')
            .fontSize(17)
            .fontWeight(FontWeight.Medium)
            .fontColor(TEXT_DARK)
            .margin({ left: 12 })
        }
        .width('100%')
        .height(48)
        .padding({ left: 14, right: 14 })
        .backgroundColor('#ffffff')

        // 搜索 / 日期+教学楼 / 图例（maxWidth 480 居中，对齐 Flutter）
        Column() {
          Row() {
            Image($r('app.media.search'))
              .width(18)
              .height(18)
              .objectFit(ImageFit.Contain)
              .margin({ left: 10, right: 6 })
            TextInput({ placeholder: '教室名称或者教室代码', text: this.searchText })
              .fontSize(14)
              .height(44)
              .layoutWeight(1)
              .backgroundColor('#00000000')
              .onChange((v: string) => {
                this.searchText = v;
              })
          }
          .width('100%')
          .height(44)
          .backgroundColor('#ffffff')
          .borderRadius(10)
          .border({ width: 1, color: BORDER_COLOR })
          .margin({ bottom: 8 })

          Row() {
            Button('日期 ' + this.dateStr(this.date))
              .height(40)
              .fontSize(14)
              .backgroundColor(PRIMARY)
              .fontColor('#ffffff')
              .layoutWeight(1)
              .onClick(() => {
                this.openDateDialog();
              })
            Button('教学楼 ' + this.chosenBuildingName)
              .height(40)
              .fontSize(14)
              .backgroundColor(PRIMARY)
              .fontColor('#ffffff')
              .layoutWeight(1)
              .margin({ left: 8 })
              .onClick(() => {
                this.openBuildingDialog();
              })
          }
          .width('100%')
          .margin({ bottom: 8 })

          Row() {
            this.legendIcon(true)
            Text('占用')
              .fontSize(13)
              .fontColor(TEXT_DARK)
              .margin({ left: 4, right: 12 })
            this.legendIcon(false)
            Text('空闲')
              .fontSize(13)
              .fontColor(TEXT_DARK)
              .margin({ left: 4 })
          }
          .width('100%')
          .justifyContent(FlexAlign.Center)
        }
        .width('100%')
        .constraintSize({ maxWidth: 480 })
        .alignSelf(ItemAlign.Center)
        .padding({ left: 14, right: 14, top: 8, bottom: 12 })

        // 主体
        if (this.loading) {
          Column() {
            LoadingProgress()
              .width(32)
              .height(32)
              .color(PRIMARY)
          }
          .width('100%')
          .layoutWeight(1)
          .justifyContent(FlexAlign.Center)
        } else if (this.errorText.length > 0) {
          Column() {
            Text('Ouch! 发生错误啦')
              .fontSize(16)
              .fontColor(TEXT_DARK)
            Text(this.errorText)
              .fontSize(13)
              .fontColor('#667085')
              .margin({ top: 8 })
            Button('点我刷新')
              .fontSize(14)
              .height(40)
              .backgroundColor(PRIMARY)
              .fontColor('#ffffff')
              .margin({ top: 14 })
              .onClick(() => {
                this.loadBuildings();
              })
          }
          .width('100%')
          .layoutWeight(1)
          .justifyContent(FlexAlign.Center)
        } else {
          List({ space: 12 }) {
            ForEach(this.filtered(), (item: EmptyClassroomItem) => {
              ListItem() {
                this.roomRow(item)
              }
            }, (item: EmptyClassroomItem) => item.buildingCode + item.name)
          }
          .width('100%')
          .constraintSize({ maxWidth: 600 })
          .alignSelf(ItemAlign.Center)
          .layoutWeight(1)
          .scrollBar(BarState.Off)
          .padding({ left: 4, right: 4, top: 8, bottom: 8 })
        }
      }
      .width('100%')
      .height('100%')
      .backgroundColor(PAGE_BG)

      if (this.showBuildingDialog) {
        Stack({ alignContent: Alignment.Center }) {
          Column()
            .width('100%')
            .height('100%')
            .backgroundColor(0x66000000)
            .onClick(() => {
              this.showBuildingDialog = false;
            })
          this.buildingDialog()
        }
        .width('100%')
        .height('100%')
      }
      if (this.showDateDialog) {
        Stack({ alignContent: Alignment.Center }) {
          Column()
            .width('100%')
            .height('100%')
            .backgroundColor(0x66000000)
            .onClick(() => {
              this.showDateDialog = false;
            })
          this.dateDialog()
        }
        .width('100%')
        .height('100%')
      }
    }
    .width('100%')
    .height('100%')
  }
}
