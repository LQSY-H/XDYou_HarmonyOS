// ClassPreviewCard4x4.ets — 最近两天课程大卡片 4x4
let localStorage4x4 = new LocalStorage();

// 与应用首页 HOME_COURSE_COLORS 一致
const COLORS_4X4: string[] = [
  '#e15759', '#4e79a7', '#59a14f', '#edc948', '#f28e2b',
  '#76b7b2', '#b07aa1', '#3f5f90', '#d37295', '#9c755f'
];

@Entry(localStorage4x4)
@Component
struct ClassPreviewCard4x4 {
  @LocalStorageProp('todayNames') todayNames: string[] = [];
  @LocalStorageProp('todayTimes') todayTimes: string[] = [];
  @LocalStorageProp('todayRooms') todayRooms: string[] = [];
  @LocalStorageProp('todayCount') todayCount: number = 0;
  @LocalStorageProp('tomorrowNames') tomorrowNames: string[] = [];
  @LocalStorageProp('tomorrowTimes') tomorrowTimes: string[] = [];
  @LocalStorageProp('tomorrowRooms') tomorrowRooms: string[] = [];
  @LocalStorageProp('tomorrowCount') tomorrowCount: number = 0;
  @LocalStorageProp('weekLabel') weekLabel: string = '';
  @LocalStorageProp('dateLabel') dateLabel: string = '';
  @LocalStorageProp('isEmpty') isEmpty: boolean = true;

  private colorAt(idx: number): string {
    return COLORS_4X4[idx % COLORS_4X4.length];
  }

  private roomAt(idx: number, list: string[]): string {
    return idx < list.length ? list[idx] : '';
  }

  private timeAt(idx: number, list: string[]): string {
    return idx < list.length ? list[idx] : '';
  }

  @Builder
  CourseRow(color: string, name: string, room: string, time: string) {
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
        if (room.length > 0) {
          Text(room)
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
      if (this.isEmpty) {
        Row() {
          Blank()
          Text(this.dateLabel + ' · ' + this.weekLabel)
            .fontSize(9)
            .fontColor('#667085')
            .maxLines(1)
        }
        .width('100%')
        .alignItems(VerticalAlign.Center)
        .margin({ bottom: 2 })

        Column() {
          Text('今天没有课了')
            .fontSize(14)
            .fontColor('#99A2AF')
        }
        .width('100%')
        .layoutWeight(1)
        .justifyContent(FlexAlign.Center)
      } else {
        Row() {
          Column() {
            Row() {
              Text('今天')
                .fontSize(13)
                .fontWeight(FontWeight.Bold)
                .fontColor('#182431')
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
            }
            .width('100%')
            .alignItems(VerticalAlign.Center)
            .margin({ bottom: 2 })

            if (this.todayCount === 0) {
              Text('今天没有课了')
                .fontSize(11)
                .fontColor('#99A2AF')
                .margin({ left: 8, top: 4 })
            } else {
              List() {
                ForEach(this.todayNames, (name: string, idx: number) => {
                  ListItem() {
                    this.CourseRow(this.colorAt(idx), name,
                      this.roomAt(idx, this.todayRooms),
                      this.timeAt(idx, this.todayTimes))
                  }
                }, (name: string, idx: number): string => 'today' + name + idx)
              }
              .width('100%')
              .layoutWeight(1)
            }
          }
          .width('48%')
          .height('100%')

          Column() {
            Row() {
              Text('明天')
                .fontSize(13)
                .fontWeight(FontWeight.Bold)
                .fontColor('#182431')
              Text(' ' + this.tomorrowCount)
                .fontSize(10)
                .fontColor('#FFFFFF')
                .backgroundColor('#E91E63')
                .height(16)
                .borderRadius(8)
                .textAlign(TextAlign.Center)
                .padding({ left: 4, right: 4 })
                .margin({ left: 4 })
              Blank()
              Text(this.dateLabel + ' · ' + this.weekLabel)
                .fontSize(9)
                .fontColor('#667085')
                .maxLines(1)
                .textOverflow({ overflow: TextOverflow.Ellipsis })
                .flexShrink(1)
            }
            .width('100%')
            .alignItems(VerticalAlign.Center)
            .margin({ bottom: 2 })

            if (this.tomorrowCount === 0) {
              Text('今天没有课了')
                .fontSize(11)
                .fontColor('#99A2AF')
                .margin({ left: 8, top: 4 })
            } else {
              List() {
                ForEach(this.tomorrowNames, (name: string, idx: number) => {
                  ListItem() {
                    this.CourseRow(this.colorAt(idx), name,
                      this.roomAt(idx, this.tomorrowRooms),
                      this.timeAt(idx, this.tomorrowTimes))
                  }
                }, (name: string, idx: number): string => 'tomorrow' + name + idx)
              }
              .width('100%')
              .layoutWeight(1)
            }
          }
          .width('48%')
          .height('100%')
        }
        .width('100%')
        .layoutWeight(1)
        .justifyContent(FlexAlign.SpaceBetween)
      }
    }
    .width('100%')
    .height('100%')
    .padding({ top: 8, left: 8, right: 8, bottom: 3 })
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
