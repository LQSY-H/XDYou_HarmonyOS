// ClassTodayCard2x2.ets — 今日课程桌面卡片 2x2（样式对齐 2x4 卡片）
let localStorage2x2 = new LocalStorage();

// 与应用首页 HOME_COURSE_COLORS 一致
const COLORS_2X2: string[] = [
  '#e15759', '#4e79a7', '#59a14f', '#edc948', '#f28e2b',
  '#76b7b2', '#b07aa1', '#3f5f90', '#d37295', '#9c755f'
];

@Entry(localStorage2x2)
@Component
struct ClassTodayCard2x2 {
  @LocalStorageProp('todayNames') todayNames: string[] = [];
  @LocalStorageProp('todayTimes') todayTimes: string[] = [];
  @LocalStorageProp('todayRooms') todayRooms: string[] = [];
  @LocalStorageProp('todayCount') todayCount: number = 0;
  @LocalStorageProp('weekLabel') weekLabel: string = '';
  @LocalStorageProp('dateLabel') dateLabel: string = '';
  @LocalStorageProp('isEmpty') isEmpty: boolean = true;

  private colorAt(idx: number): string {
    return COLORS_2X2[idx % COLORS_2X2.length];
  }

  private roomAt(idx: number): string {
    return idx < this.todayRooms.length ? this.todayRooms[idx] : '';
  }

  private timeAt(idx: number): string {
    return idx < this.todayTimes.length ? this.todayTimes[idx] : '';
  }

  // 与 2x4 卡片一致的课程行样式
  @Builder
  CourseRow(color: string, name: string, sub: string, time: string) {
    Row() {
      Row()
        .width(5)
        .height(30)
        .borderRadius(4)
        .backgroundColor(color)
        .margin({ left: 6, right: 6 })
      Column() {
        Text(name)
          .fontSize(11)
          .fontWeight(FontWeight.Medium)
          .fontColor(color)
          .maxLines(1)
          .textOverflow({ overflow: TextOverflow.Ellipsis })
          .width('100%')
        if (sub.length > 0) {
          Text(sub)
            .fontSize(9)
            .fontWeight(FontWeight.Medium)
            .fontColor(color)
            .maxLines(1)
            .textOverflow({ overflow: TextOverflow.Ellipsis })
            .width('100%')
            .margin({ top: 1 })
        }
      }
      .layoutWeight(1)
      .alignItems(HorizontalAlign.Start)
      if (time.length > 0) {
        Text(time)
          .fontSize(9)
          .fontWeight(FontWeight.Medium)
          .fontColor(color)
          .maxLines(2)
          .textOverflow({ overflow: TextOverflow.Ellipsis })
          .flexShrink(0)
          .margin({ right: 6 })
      }
    }
    .width('100%')
    .height(36)
    .alignItems(VerticalAlign.Center)
    .backgroundColor('#' + '1A' + color.substring(1))
    .borderRadius(8)
    .margin({ bottom: 4 })
  }

  build() {
    Column() {
      Row() {
        Text('今日课程')
          .fontSize(14)
          .fontWeight(FontWeight.Bold)
          .fontColor('#182431')
          .margin({ left: 6 })
        Text(' ' + this.todayCount)
          .fontSize(10)
          .fontColor('#FFFFFF')
          .backgroundColor('#3f5f90')
          .height(16)
          .borderRadius(8)
          .textAlign(TextAlign.Center)
          .padding({ left: 4, right: 4 })
          .margin({ left: 4 })
        Blank()
        Text(this.dateLabel)
          .fontSize(9)
          .fontColor('#667085')
          .maxLines(1)
      }
      .width('100%')
      .alignItems(VerticalAlign.Center)
      .margin({ bottom: 4 })

      if (this.isEmpty) {
        Column() {
          Text('今天没有课了')
            .fontSize(14)
            .fontColor('#99A2AF')
        }
        .width('100%')
        .layoutWeight(1)
        .justifyContent(FlexAlign.Center)
      } else {
        List() {
          ForEach(this.todayNames, (name: string, idx: number) => {
            ListItem() {
              this.CourseRow(this.colorAt(idx), name,
                this.roomAt(idx),
                this.timeAt(idx))
            }
          }, (name: string, idx: number): string => name + idx)
        }
        .width('100%')
        .layoutWeight(1)
      }
    }
    .width('100%')
    .height('100%')
    .padding({ top: 5, left: 8, right: 8, bottom: 3 })
    .backgroundColor('#FFFFFF')
    .borderRadius(16)
    .onClick(() => {
      // 点击卡片跳转回 XDYou 应用
      postCardAction(this, {
        action: 'router',
        abilityName: 'EntryAbility',
        params: { router: 'home' }
      });
    })
  }
}
