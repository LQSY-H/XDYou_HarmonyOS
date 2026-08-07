import { router } from '@kit.ArkUI';
import { PreferenceUtil } from '../common/database/PreferenceUtil';
import { image } from '@kit.ImageKit';
import { util } from '@kit.ArkTS';
import { window } from '@kit.ArkUI';
import { HomeDataProvider } from '../services/HomeDataProvider';
import { EhallService, SemesterUtil } from '../services/EhallService';
import { ClassService } from '../services/ClassService';
import { ClassItemModel, SYSJ_SECTION_TIMES } from '../services/Models';
import { VersionService } from '../services/VersionService';
import { SchoolCardService } from '../services/SchoolCardService';
import { ToastUtil } from '../common/utils/ToastUtil';

const HOME_COURSE_COLORS: string[] = [
  '#e15759', '#4e79a7', '#59a14f', '#edc948', '#f28e2b',
  '#76b7b2', '#b07aa1', '#3f5f90', '#d37295', '#9c755f'
];

class HomeFunctionItem {
  title: string = '';
  subtitle: string = '';
  icon: Resource = $r('app.media.gradeinquiry');
  route: string = '';

  constructor(title: string, subtitle: string, icon: Resource, route: string) {
    this.title = title;
    this.subtitle = subtitle;
    this.icon = icon;
    this.route = route;
  }
}

class SmallFunctionItem {
  title: string = '';
  icon: Resource = $r('app.media.gradeinquiry');
  route: string = '';

  constructor(title: string, icon: Resource, route: string) {
    this.title = title;
    this.icon = icon;
    this.route = route;
  }
}

/**
 * 校园信息首页：顶部浅蓝横幅问候 + 四大功能列表 + 小功能宫格。
 * UI 与配色对齐用户原始 XDYou_HarmonyOS 主页（白底 #fefefe、卡片 #f7f7ff、深蓝 #3f5f90）。
 */
@Component
export default struct Home {
  @StorageLink('accent_color') accentColor: string = '#3f5f90';
  @StorageLink('home_elec_remain') elecRemain: string = '—';
  @StorageLink('home_elec_readtime') elecReadTime: string = '—';
  @StorageLink('home_lib_borrow') libBorrow: string = '—';
  @StorageLink('home_lib_overdue') libOverdue: string = '—';
  @StorageLink('home_card_balance') cardBalance: string = '—';
  @StorageLink('home_card_consume') cardConsume: string = '—';
  @StorageLink('home_card_consume_date') cardConsumeDate: string = '—';
  @StorageLink('home_net_used') netUsed: string = '—';
  @StorageLink('home_net_devices') netDevices: string = '—';

  @State greeting: string = '下午好';
  @State currentWeek: number = 1;
  @State isGuest: boolean = false;
  @State refreshing: boolean = false;
  @State versionText: string = '';
  @State todayClasses: ClassItemModel[] = [];
  @State classLoaded: boolean = false;
  @State statusBarHeight: number = 0;
  @State showQrDialog: boolean = false;
  @State qrPm: image.PixelMap | null = null;
  private endCheckTimer: number = -1;

  private smallFunctions: SmallFunctionItem[] = [
    new SmallFunctionItem('成绩查询', $r('app.media.gradeinquiry'), 'pages/Score'),
    new SmallFunctionItem('考试安排', $r('app.media.examschedule'), 'pages/Exam'),
    new SmallFunctionItem('空闲教室', $r('app.media.availableclassrooms'), 'pages/EmptyClassroom'),
    new SmallFunctionItem('考勤查询', $r('app.media.attendance'), 'pages/Attendance'),
    new SmallFunctionItem('校园网', $r('app.media.networkusage'), 'pages/SchoolNet'),
    new SmallFunctionItem('宿舍水机', $r('app.media.water'), 'pages/DormWater'),
    new SmallFunctionItem('实验信息', $r('app.media.physicsexperiment'), 'pages/Experiment'),
    new SmallFunctionItem('体育信息', $r('app.media.sportsinformation'), 'pages/Sport')
  ];

  aboutToAppear(): void {
    this.loadStatusBarHeight();
    const hour: number = new Date().getHours();
    if (hour < 6) {
      this.greeting = '夜深了';
    } else if (hour < 12) {
      this.greeting = '上午好';
    } else if (hour < 18) {
      this.greeting = '下午好';
    } else {
      this.greeting = '晚上好';
    }
    // 双保险：已登录时即使残留旧的 is_guest 标记，也按非游客渲染
    this.isGuest = PreferenceUtil.getBool('is_guest', false) &&
      !PreferenceUtil.getBool('is_logged_in', false);
    this.currentWeek = SemesterUtil.calcCurrentWeekFromNow();
    VersionService.getCurrentVersion().then((v: string) => {
      this.versionText = v;
    }).catch(() => {
      this.versionText = '1.0.0';
    });
    this.loadData();
    // 每 60 秒复查一次，实时隐藏已经上完的课程（与桌面卡片逻辑一致）
    this.endCheckTimer = setInterval(() => {
      this.filterEndedClasses();
    }, 60000);
  }

  aboutToDisappear(): void {
    if (this.endCheckTimer >= 0) {
      clearInterval(this.endCheckTimer);
      this.endCheckTimer = -1;
    }
  }

  private loadStatusBarHeight(): void {
    try {
      window.getLastWindow(getContext(this)).then((win: window.Window) => {
        const area: window.AvoidArea = win.getWindowAvoidArea(window.AvoidAreaType.TYPE_SYSTEM);
        this.statusBarHeight = area.topRect.height;
      }).catch(() => {
      });
    } catch (e) {
    }
  }

  private checkUpdate(): void {
    VersionService.checkForUpdate().then((info) => {
      if (info !== null) {
        ToastUtil.show('发现新版本：' + info.version);
      } else {
        ToastUtil.show('当前已是最新版本');
      }
    }).catch(() => {
      ToastUtil.show('检查更新失败');
    });
  }

  private async loadData(): Promise<void> {
    this.refreshing = true;
    try {
      if (!this.isGuest) {
        // 本地没有学期记录时先同步学校系统的当前学期；用户手动切换过的学期则保留
        let semCode: string = PreferenceUtil.getString('current_semester');
        if (semCode.length === 0) {
          try {
            semCode = await EhallService.getInstance().syncSemesterInfo();
          } catch (e) {
            semCode = SemesterUtil.getCurrentSemesterCode();
          }
        }
        // 确保当前学期开学日/周数已同步，周数显示与学校一致
        try {
          await SemesterUtil.ensureCalendar(semCode);
        } catch (e) {
        }
        const sid: string = PreferenceUtil.getString('ids_account');
        // 从学校校历接口取真实开学日（cxjcs.do → XQKSRQ），周数以此为准
        this.currentWeek = SemesterUtil.calcCurrentWeekFromNow();
        await HomeDataProvider.load();
        await this.loadTodayClasses(semCode, sid);
      }
      this.currentWeek = SemesterUtil.calcCurrentWeekFromNow();
    } catch (e) {
    }
    this.refreshing = false;
  }

  private async loadTodayClasses(semCode: string, sid: string): Promise<void> {
    this.classLoaded = false;
    this.todayClasses = [];
    try {
      const body: string = await ClassService.getInstance().getClassTable(semCode, sid, false);
      // 课表落盘，供桌面卡片读取
      EhallService.syncClassTableToCard(semCode, body);
      const all: ClassItemModel[] = ClassService.parseClassTable(body);
      const now: Date = new Date();
      const day: number = now.getDay() === 0 ? 7 : now.getDay();
      const list: ClassItemModel[] = [];
      for (const c of all) {
        if (c.skxq === day.toString() &&
          c.skzc.length >= this.currentWeek &&
          c.skzc.charAt(this.currentWeek - 1) === '1') {
          list.push(c);
        }
      }
      list.sort((a: ClassItemModel, b: ClassItemModel) => parseInt(a.ksjc) - parseInt(b.ksjc));
      // 已上完的课程直接隐藏（与桌面卡片一致）
      this.todayClasses = list.filter((c: ClassItemModel) => !this.isSectionEnded(c.jsjc));
      this.classLoaded = true;
    } catch (e) {
      this.classLoaded = false;
    }
  }

  // 判断某节课是否已结束（结束时间已过即隐藏，与 ClassFormData.isClassEnded 一致）
  private isSectionEnded(endSection: string): boolean {
    const sec: number = parseInt(endSection);
    if (isNaN(sec) || sec < 1) {
      return false;
    }
    const idx: number = (sec - 1) * 2 + 1;
    if (idx >= SYSJ_SECTION_TIMES.length) {
      return false;
    }
    const endStr: string = SYSJ_SECTION_TIMES[idx];
    const parts: string[] = endStr.split(':');
    if (parts.length !== 2) {
      return false;
    }
    const endMin: number = parseInt(parts[0]) * 60 + parseInt(parts[1]);
    const now: Date = new Date();
    const nowMin: number = now.getHours() * 60 + now.getMinutes();
    return nowMin > endMin;
  }

  // 实时复查：把已经上完的课程从今日列表里移除
  private filterEndedClasses(): void {
    if (this.todayClasses.length === 0) {
      return;
    }
    const remaining: ClassItemModel[] =
      this.todayClasses.filter((c: ClassItemModel) => !this.isSectionEnded(c.jsjc));
    if (remaining.length !== this.todayClasses.length) {
      this.todayClasses = remaining;
    }
  }

  private sectionClock(section: string, isEnd: boolean): string {
    const sec: number = parseInt(section);
    if (isNaN(sec) || sec < 1) {
      return '';
    }
    const idx: number = (sec - 1) * 2 + (isEnd ? 1 : 0);
    if (idx < SYSJ_SECTION_TIMES.length) {
      return SYSJ_SECTION_TIMES[idx].substring(0, 5);
    }
    return '';
  }

  private todayDateText(): string {
    const now: Date = new Date();
    const m: string = (now.getMonth() + 1).toString();
    const d: string = now.getDate().toString();
    const dow: number = now.getDay() === 0 ? 7 : now.getDay();
    return m + '月' + d + '日 周' + (dow === 7 ? '日' : '一二三四五六'.charAt(dow - 1));
  }

  private weekInfoText(): string {
    const semCode: string = SemesterUtil.getCurrentSemesterCode();
    if (SemesterUtil.isDateInSemester(semCode, 20)) {
      return '第 ' + this.currentWeek.toString() + ' 周';
    }
    return '当前在假期中';
  }

  @Builder
  fourFunction(item: HomeFunctionItem, showQr: boolean = false) {
    Row() {
      Image(item.icon)
        .width(28)
        .height(28)
        .margin({ left: 16, right: 16 })
        .fillColor(this.accentColor)
      Column() {
        Text(item.title)
          .fontSize(16)
          .margin({ bottom: 2 })
        Text(item.subtitle)
          .fontSize(12)
      }
      .alignItems(HorizontalAlign.Start)
      .layoutWeight(1)
      if (showQr) {
        // 支付码按钮：深蓝圆角矩形边框，内含 icon + “支付码”文字
        Row() {
          Image($r('app.media.qrcode'))
            .width(18)
            .height(18)
            .objectFit(ImageFit.Contain)
            .fillColor(this.accentColor)
          Text('支付码')
            .fontSize(12)
            .fontColor(this.accentColor)
            .margin({ left: 4 })
        }
        .height(30)
        .padding({ left: 10, right: 10 })
        .borderRadius(8)
        .border({ width: 1.5, color: this.accentColor })
        .margin({ right: 16 })
        .justifyContent(FlexAlign.Center)
        .alignItems(VerticalAlign.Center)
          .onClick(() => {
            this.loadQr();
          })
      }
    }
    .width('100%')
    .margin({ top: 16, bottom: 16 })
    .onClick(() => {
      router.pushUrl({ url: item.route });
    })
  }

  private async loadQr(): Promise<void> {
    try {
      const base64: string = await SchoolCardService.getInstance().getQRCodeBase64();
      const helper = new util.Base64Helper();
      const bytes: Uint8Array = helper.decodeSync(base64.split(',')[1] ?? base64);
      const buffer: ArrayBuffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
      const source: image.ImageSource = image.createImageSource(buffer);
      this.qrPm = await source.createPixelMap();
      this.showQrDialog = true;
    } catch (e) {
      ToastUtil.show('付款码加载失败');
    }
  }

  @Builder
  qrDialog() {
    Column() {
      Row() {
        Text('支付码')
          .fontSize(16)
          .fontWeight(FontWeight.Bold)
          .fontColor('#182431')
        Blank()
        Text('✕')
          .fontSize(18)
          .fontColor('#999999')
          .onClick(() => {
            this.showQrDialog = false;
          })
      }
      .width('100%')
      .margin({ bottom: 14 })
      if (this.qrPm !== null) {
        Image(this.qrPm)
          .width(200)
          .height(200)
          .objectFit(ImageFit.Contain)
          .backgroundColor('#ffffff')
          .padding(8)
      }
      Button('重新加载')
        .fontSize(13)
        .height(34)
        .backgroundColor('#f7f7ff')
        .fontColor('#3f5f90')
        .margin({ top: 12 })
        .onClick(() => {
          this.loadQr();
        })
    }
    .width('82%')
    .padding(20)
    .backgroundColor('#ffffff')
    .borderRadius(16)
  }

  @Builder
  smallCell(item: SmallFunctionItem) {
    Column() {
      Image(item.icon)
        .height(28)
        .fillColor(this.accentColor)
      Text(item.title)
        .fontSize(12)
        .margin({ top: '6vp' })
    }
    .width('100%')
    .margin({ top: 14, bottom: 14 })
    .onClick(() => {
      router.pushUrl({ url: item.route });
    })
  }

  build() {
    Stack() {
      Column() {
      // 顶部横幅（对标原始主页：25% 高、浅蓝紫底、深蓝问候语位于左下）
      Column() {
        Column() {
          Text(this.greeting + ' 今天如何')
            .fontSize(22)
            .fontColor(this.accentColor)
            .fontWeight(FontWeight.Medium)
        }
        .alignItems(HorizontalAlign.Start)
        .padding({ left: 24, top: this.statusBarHeight, bottom: 12 })
        .position({ x: 0, y: '100%' })
        .translate({ y: '-100%' })
      }
      .height('25%')
      .backgroundColor('#f7f7ff')
      .width('100%')
      .expandSafeArea([SafeAreaType.SYSTEM], [SafeAreaEdge.TOP])

      // 游客模式提示条
      if (this.isGuest) {
        Row() {
          Text('游客模式下校园数据功能不可用，登录后解锁全部功能')
            .fontSize(12)
            .fontColor(this.accentColor)
            .layoutWeight(1)
          Button('去登录')
            .height(28)
            .fontSize(12)
            .backgroundColor('#3f5f90')
            .fontColor('#ffffff')
            .onClick(() => {
              router.replaceUrl({ url: 'pages/Login' });
            })
        }
        .width('100%')
        .padding({ left: 16, right: 16, top: 8, bottom: 8 })
        .backgroundColor('#FFF4CC')
      }

      Refresh({ refreshing: this.refreshing }) {
        Scroll() {
          Column() {
            // 课程表卡片（对标 Flutter ClassTableCard）
            Column() {
              Row() {
                Image($r('app.media.classtable'))
                  .width(32)
                  .height(32)
                  .margin({ left: 16, right: 14 })
                  .fillColor(this.accentColor)
                Column() {
                  Text(this.isGuest ? '登录后查看今日课程' :
                    (this.todayClasses.length > 0 ? '今日还有 ' + this.todayClasses.length.toString() + ' 个日程' :
                      (this.classLoaded ? '今日安排完成' : '请稍候，正在获取课程信息')))
                    .fontSize(20)
                    .fontColor('#182431')
                    .fontWeight(FontWeight.Medium)
                  Text(this.todayDateText() + ' ' + this.weekInfoText())
                    .fontSize(14)
                    .fontColor('#182431')
                    .margin({ top: 2 })
                }
                .alignItems(HorizontalAlign.Start)
                .layoutWeight(1)
              }
              .width('100%')
              .padding({ top: 12, bottom: 10 })

              // 今日课程条目
              ForEach(this.todayClasses, (course: ClassItemModel, index: number) => {
                Row() {
                  Row()
                    .width(8)
                    .height(38)
                    .borderRadius(8)
                    .backgroundColor(HOME_COURSE_COLORS[index % HOME_COURSE_COLORS.length])
                    .margin({ left: 16, right: 10 })
                  Column() {
                    Text(course.kcm)
                      .fontSize(16)
                      .fontWeight(FontWeight.Medium)
                      .fontColor(HOME_COURSE_COLORS[index % HOME_COURSE_COLORS.length])
                      .maxLines(1)
                      .textOverflow({ overflow: TextOverflow.Ellipsis })
                    Text(course.jasmc.length > 0 ? course.jasmc : '地点待定')
                      .fontSize(14)
                      .fontWeight(FontWeight.Medium)
                      .fontColor(HOME_COURSE_COLORS[index % HOME_COURSE_COLORS.length])
                      .maxLines(1)
                      .textOverflow({ overflow: TextOverflow.Ellipsis })
                      .margin({ top: 2 })
                  }
                  .alignItems(HorizontalAlign.Start)
                  .layoutWeight(1)
                  Column() {
                    Text(this.sectionClock(course.ksjc, false))
                      .fontSize(15)
                      .fontWeight(FontWeight.Medium)
                      .fontColor(HOME_COURSE_COLORS[index % HOME_COURSE_COLORS.length])
                    Text(this.sectionClock(course.jsjc, true))
                      .fontSize(15)
                      .fontWeight(FontWeight.Medium)
                      .fontColor(HOME_COURSE_COLORS[index % HOME_COURSE_COLORS.length])
                      .margin({ top: 2 })
                  }
                  .alignItems(HorizontalAlign.End)
                  .margin({ right: 16 })
                }
                .width('100%')
                .padding({ top: 5, bottom: 5 })
                .backgroundColor('#' + '20' + HOME_COURSE_COLORS[index % HOME_COURSE_COLORS.length])
                .borderRadius(8)
                .margin({ left: 12, right: 12, bottom: 6 })
              }, (course: ClassItemModel, index: number) => course.kxh + '_' + index.toString())
            }
            .width('90%')
            .backgroundColor('#f7f7ff')
            .borderRadius(8)
            .margin({ top: 16, bottom: 4 })
            .onClick(() => {
              router.pushUrl({ url: 'pages/Classtable' });
            })

            // 四大功能列表
            List() {
              ListItem() {
                Row() {
                  this.fourFunction(new HomeFunctionItem('用电查询',
                    this.elecRemain === '—' ? '—' : '剩余 ' + this.elecRemain + ' kWh',
                    $r('app.media.electricitybillinquiry'), 'pages/Electricity'))
                }
                .backgroundColor('#f7f7ff')
                .borderRadius(8)
                .margin({ top: 4, bottom: 4 })
              }
              ListItem() {
                Row() {
                  this.fourFunction(new HomeFunctionItem('网络用量',
                    this.netUsed === '—' ? '—' : '已使用流量：' + this.netUsed,
                    $r('app.media.networkusage'), 'pages/SchoolNet'))
                }
                .backgroundColor('#f7f7ff')
                .borderRadius(8)
                .margin({ top: 4, bottom: 4 })
              }
              ListItem() {
                Row() {
                  this.fourFunction(new HomeFunctionItem('图书借阅',
                    this.libBorrow === '—' ? '—' : '借书 ' + this.libBorrow + ' 本',
                    $r('app.media.bookborrowing'), 'pages/Library'))
                }
                .backgroundColor('#f7f7ff')
                .borderRadius(8)
                .margin({ top: 4, bottom: 4 })
              }
              ListItem() {
                Row() {
                  this.fourFunction(new HomeFunctionItem('校园卡',
                    this.cardBalance === '—' ? '—' : '余额 ¥' + this.cardBalance,
                    $r('app.media.campuscard'), 'pages/SchoolCard'), true)
                }
                .backgroundColor('#f7f7ff')
                .borderRadius(8)
                .margin({ top: 4, bottom: 4 })
              }
            }
            .width('90%')
            .height('auto')

            // 小功能宫格
            Grid() {
              ForEach(this.smallFunctions, (item: SmallFunctionItem) => {
                GridItem() {
                  this.smallCell(item)
                }
                .backgroundColor('#f7f7ff')
                .borderRadius(8)
              }, (item: SmallFunctionItem) => item.route)
            }
            .width('90%')
            .height(172)
            .columnsTemplate('1fr 1fr 1fr 1fr')
            .rowsTemplate('1fr 1fr')
            .columnsGap(8)
            .rowsGap(8)
            .padding({ top: 12 })

            // 检查更新（底部）
            Row() {
              Text('检查更新')
                .fontSize(13)
                .fontColor(this.accentColor)
              Blank()
              Text('版本 ' + this.versionText)
                .fontSize(12)
                .fontColor('#667085')
            }
            .width('90%')
            .padding({ top: 8, bottom: 8, left: 8, right: 8 })
            .onClick(() => {
              this.checkUpdate();
            })

            Blank().height(20)
          }
          .width('100%')
          .alignItems(HorizontalAlign.Center)
        }
        .width('100%')
        .layoutWeight(1)
        .scrollBar(BarState.Off)
        .edgeEffect(EdgeEffect.Spring, { alwaysEnabled: true })
      }
      .width('100%')
      .layoutWeight(1)
      .onRefreshing(() => {
        this.loadData();
      })
    }
    .width('100%')
    .height('100%')
    .backgroundColor('#fefefe')

      if (this.showQrDialog) {
        Stack({ alignContent: Alignment.Center }) {
          Column()
            .width('100%')
            .height('100%')
            .backgroundColor(0x66000000)
            .onClick(() => {
              this.showQrDialog = false;
            })
          this.qrDialog()
        }
        .width('100%')
        .height('100%')
      }
    }
    .width('100%')
    .height('100%')
  }
}
