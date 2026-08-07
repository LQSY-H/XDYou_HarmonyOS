import { router, window } from '@kit.ArkUI';
import { PreferenceUtil } from '../common/database/PreferenceUtil';
import { ClassService } from '../services/ClassService';
import { EhallService, SemesterUtil } from '../services/EhallService';
import { ExamService } from '../services/ExamService';
import { ExperimentService } from '../services/ExperimentService';
import { ClassItemModel, UnscheduledCourse, ClassChange, ExamItemModel, SYSJ_SECTION_TIMES } from '../services/Models';
import { ToastUtil } from '../common/utils/ToastUtil';

const COURSE_COLORS: string[] = [
  '#F44336', '#E91E63', '#9C27B0', '#673AB7', '#3F51B5', '#2196F3',
  '#03A9F4', '#00BCD4', '#009688', '#4CAF50', '#8BC34A', '#CDDC39',
  '#FFEB3B', '#FF9800', '#FF5722', '#795548'
];

const CUSTOM_COLOR: string = '#5C6BC0';
const LEFT_ROW: number = 26;
const MID_ROW_HEIGHT: number = 54;
const SECTION_ROWS: number = 11;
// 午休/晚休在时间轴上占的空隙（以“一节高度”为 1 的比例），
// 让 12:00-14:00、17:30-19:00 之间的考试/课程卡片有真实空间，避免被压缩
const BREAK_RATIO: number = 0.5;
// 顶部周条高度：需要包住胶囊里的文字 + 5x5 圆点 + 高亮背景的上下留白
const WEEK_BAR_H: number = 90;

class CustomClassItem {
  name: string = '';
  teacher: string = '';
  room: string = '';
  day: number = 1;
  start: number = 1;
  end: number = 2;
}

// 映射进课表的考试/实验事件（与普通课程同款卡片，只占对应时间段）
class ExtraEventItem {
  name: string = '';
  place: string = '';
  week: number = 1;
  day: number = 1;
  startRow: number = 0;
  endRow: number = 1;
  colorKey: string = '';
  sourceExam: ExamItemModel | null = null;
}

function range(n: number): number[] {
  const arr: number[] = [];
  for (let i: number = 1; i <= n; i++) {
    arr.push(i);
  }
  return arr;
}

// 物理实验缓存缺失时，每个应用会话只尝试补拉一次
let physicsPreloadTried: boolean = false;

// 颜色工具：hex -> HSL / HSL -> hex，用于生成浅色实底与同色系深色边框
function hexToHsl(hex: string): number[] {
  const r: number = parseInt(hex.substring(1, 3), 16) / 255;
  const g: number = parseInt(hex.substring(3, 5), 16) / 255;
  const b: number = parseInt(hex.substring(5, 7), 16) / 255;
  const max: number = Math.max(r, g, b);
  const min: number = Math.min(r, g, b);
  const l: number = (max + min) / 2;
  const d: number = max - min;
  const s: number = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  let h: number = 0;
  if (d !== 0) {
    if (max === r) {
      h = ((g - b) / d) % 6;
    } else if (max === g) {
      h = (b - r) / d + 2;
    } else {
      h = (r - g) / d + 4;
    }
    h *= 60;
    if (h < 0) {
      h += 360;
    }
  }
  return [h, s, l];
}

function hslToHex(h: number, s: number, l: number): string {
  const c: number = (1 - Math.abs(2 * l - 1)) * s;
  const x: number = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m: number = l - c / 2;
  let r: number = 0;
  let g: number = 0;
  let b: number = 0;
  if (h < 60) {
    r = c; g = x;
  } else if (h < 120) {
    r = x; g = c;
  } else if (h < 180) {
    g = c; b = x;
  } else if (h < 240) {
    g = x; b = c;
  } else if (h < 300) {
    r = x; b = c;
  } else {
    r = c; b = x;
  }
  const toHex = (v: number): string => {
    const n: number = Math.round((v + m) * 255);
    const s2: string = n.toString(16);
    return s2.length === 1 ? '0' + s2 : s2;
  };
  return '#' + toHex(r) + toHex(g) + toHex(b);
}

/**
 * 我的日程表（逐项对齐 Flutter ContentClassTablePage / ClassTableView）：
 * 61 块时间网格（手机 48 块 + 纵向滚动）、左列节次时间、周条圆点总览、
 * 左右滑动切周、今日列高亮、当前时间指示线、已完成课程拆分变淡、点击课程详情卡。
 */
@Entry
@Component
struct Classtable {
  @State week: number = 1;
  @State courses: ClassItemModel[] = [];
  @State customClasses: CustomClassItem[] = [];
  @State unscheduled: UnscheduledCourse[] = [];
  @State changes: ClassChange[] = [];
  @State loading: boolean = true;
  @State errorText: string = '';
  @State semesterText: string = '';
  @State showMenu: boolean = false;
  @State showDetail: boolean = false;
  @State detailItem: ClassItemModel | null = null;
  @State showExamDetail: boolean = false;
  @State detailExam: ExamItemModel | null = null;
  @State showAddClass: boolean = false;
  @State addName: string = '';
  @State addTeacher: string = '';
  @State addRoom: string = '';
  @State addDay: number = 1;
  @State addStart: number = 1;
  @State addEnd: number = 2;
  @State dialogKind: string = '';
  @State bgShow: boolean = false;
  @State bgPath: string = '';
  @State showSemesterDialog: boolean = false;
  // 学期选择滚轮：起始学年 / 结束学年（强制联动）/ 学期
  @State semesterStartYear: number = 2025;
  @State semesterEndYear: number = 2026;
  @State semesterTerm: number = 1;
  private semesterYears: string[] = [];
  private semesterTerms: string[] = ['1 秋季学期', '2 春季学期', '3 短学期'];
  @State semesterStartYearIndex: number = 0;
  @State semesterEndYearIndex: number = 1;
  @State semesterTermIndex: number = 0;
  @State gridW: number = 360;
  @State gridH: number = 610;
  @State rowH: number = 46;
  @State extraEvents: ExtraEventItem[] = [];

  @State maxWeek: number = 20;
  private colorsMap: Map<string, string> = new Map<string, string>();
  private swiperController: SwiperController = new SwiperController();
  private weekScroller: Scroller = new Scroller();

  aboutToAppear(): void {
    this.bgShow = PreferenceUtil.getBool('class_bg_show', false);
    this.bgPath = PreferenceUtil.getString('class_bg_path');
    // 周数上限以学校系统校历为准（同步学期时写入 semester_week_count，未同步时按标准推断）
    this.maxWeek = SemesterUtil.getStandardWeekCount(SemesterUtil.getCurrentSemesterCode());
    const w: number = SemesterUtil.calcCurrentWeekFromNow();
    // 不在教学周期内时显示到最后一周
    this.week = Math.min(Math.max(w, 1), this.maxWeek);
    this.semesterText = SemesterUtil.formatSemester(SemesterUtil.getCurrentSemesterCode());
    this.measureLayout();
    this.loadCustom();
    // 进入页面：先渲染本地缓存，后台静默刷新（不弹提示）
    this.loadData(true, true);
    // 等周条渲染完成后，让当前周默认出现在可视区最左边
    setTimeout(() => {
      this.scrollWeekChipsToStart(this.week);
    }, 250);
  }

  private measureLayout(): void {
    try {
      window.getLastWindow(getContext(this)).then((win: window.Window) => {
        const props: window.WindowProperties = win.getWindowProperties();
        const vpW: number = px2vp(props.windowRect.width);
        const vpH: number = px2vp(props.windowRect.height);
        let statusH: number = 0;
        try {
          const area: window.AvoidArea = win.getWindowAvoidArea(window.AvoidAreaType.TYPE_SYSTEM);
          statusH = px2vp(area.topRect.height);
        } catch (e) {
        }
        const avail: number = vpH - statusH - 48 - WEEK_BAR_H - MID_ROW_HEIGHT - 8;
        // 总行数 = 11 节 + 午休/晚休两段空隙
        const totalRows: number = SECTION_ROWS + 2 * BREAK_RATIO;
        this.rowH = Math.max(26, avail / totalRows);
        this.gridH = this.rowH * totalRows;
        this.gridW = vpW;
      }).catch(() => {
      });
    } catch (e) {
    }
  }

  private blockWidth(): number {
    return (this.gridW - LEFT_ROW) / 7;
  }

  private colorOf(course: string): string {
    let color: string | undefined = this.colorsMap.get(course);
    if (color === undefined) {
      color = COURSE_COLORS[this.colorsMap.size % COURSE_COLORS.length];
      this.colorsMap.set(course, color);
    }
    return color;
  }

  // 卡片浅色实底（原 Flutter palette.shade100 近似）
  private cardInner(hex: string): string {
    const hsl: number[] = hexToHsl(hex);
    return hslToHex(hsl[0], hsl[1], 0.90);
  }

  // 卡片同色系略深描边（原 Flutter palette.shade300 近似）
  private cardBorder(hex: string): string {
    const hsl: number[] = hexToHsl(hex);
    return hslToHex(hsl[0], hsl[1], 0.70);
  }

  // 解析课表主体 + 未排课 + 课程调整（共用）
  private async applyClassData(body: string, semCode: string): Promise<void> {
    this.courses = ClassService.parseClassTable(body);
    if (!PreferenceUtil.getBool('role')) {
      const sid: string = PreferenceUtil.getString('ids_account');
      try {
        const uns: string = await ClassService.getInstance().getUnscheduledCoursesEhall(semCode, sid);
        this.unscheduled = ClassService.parseUnscheduledCourses(uns);
      } catch (e) {
        this.unscheduled = [];
      }
      try {
        const ch: string = await ClassService.getInstance().getClassChangesEhall(semCode);
        this.changes = ClassService.parseClassChanges(ch, semCode);
      } catch (e) {
        this.changes = [];
      }
    }
  }

  /**
   * 加载课表。
   * silent=true（进入页面）：先立即渲染本地缓存，再后台静默刷新，刷新成功自动更新，不弹提示；
   * silent=false（主动刷新）：显示 loading，并提示刷新结果。
   */
  private async loadData(force: boolean, silent: boolean = false): Promise<void> {
    // 本地没有学期记录时，先同步学校系统当前学期（失败回退本地推断）；
    // 用户手动切换过的学期（current_semester 非空）则保留，不被自动覆盖。
    let semCode: string = '';
    const savedSem: string = PreferenceUtil.getString('current_semester');
    if (savedSem.length > 0) {
      semCode = savedSem;
    } else {
      try {
        semCode = await EhallService.getInstance().syncSemesterInfo();
      } catch (e) {
        semCode = SemesterUtil.getCurrentSemesterCode();
      }
    }
    // 确保当前学期的开学日/总周数已同步（周次与日期以此为准）
    try {
      await SemesterUtil.ensureCalendar(semCode);
    } catch (e) {
    }
    this.maxWeek = SemesterUtil.getStandardWeekCount(semCode);
    this.semesterText = SemesterUtil.formatSemester(semCode);
    const w: number = SemesterUtil.calcCurrentWeekFromNow();
    this.week = Math.min(Math.max(w, 1), this.maxWeek);
    setTimeout(() => {
      this.scrollWeekChipsToStart(this.week);
    }, 200);
    const sid: string = PreferenceUtil.getString('ids_account');

    // 1) 先加载先前缓存过的课表（含过期缓存），立即渲染，避免白屏/等待
    let hasCached: boolean = false;
    try {
      const cached: string | null = await ClassService.getInstance().getCachedClassTableStale(semCode, sid);
      if (cached !== null && cached.length > 0) {
        // 缓存里存的是 JSON.stringify(body)，需再解析一层
        let body: string = cached;
        try {
          body = JSON.parse(cached) as string;
        } catch (e) {
        }
        if (body.length > 0) {
          await this.applyClassData(body, semCode);
          hasCached = true;
        }
      }
    } catch (e) {
    }

    // 2) 主动刷新或无缓存时显示 loading
    this.errorText = '';
    if (!silent || !hasCached) {
      this.loading = true;
    }

    // 3) 拉取最新数据（force=true 走网络并更新缓存；失败时 getOrFetch 会用过期缓存兜底）
    try {
      const body: string = await ClassService.getInstance().getClassTable(semCode, sid, force);
      // 课表落盘，供桌面卡片读取
      EhallService.syncClassTableToCard(semCode, body);
      await this.applyClassData(body, semCode);
      this.errorText = '';
      if (!silent) {
        ToastUtil.show('日程表已刷新');
      }
    } catch (e) {
      // 已有缓存则保留缓存展示，静默模式不打扰
      if (!hasCached) {
        this.errorText = '加载失败，请检查网络或登录状态';
      }
    } finally {
      this.loading = false;
    }

    // 后台映射考试与物理实验到课表（不阻塞课表主体渲染）
    this.loadExtras();
  }

  // ==================== 考试 / 物理实验 映射 ====================

  private async loadExtras(): Promise<void> {
    const list: ExtraEventItem[] = [];
    // 1) 考试：按日期 + 起止时间换算到对应周/天/节次
    try {
      const semCode: string = SemesterUtil.getCurrentSemesterCode();
      const body: string = await ExamService.getInstance().getExamSchedule(semCode);
      const exams: ExamItemModel[] = ExamService.parseExamSchedule(body);
      for (const e of exams) {
        const ev: ExtraEventItem | null = this.examEvent(e);
        if (ev !== null) {
          list.push(ev);
        }
      }
    } catch (e) {
    }
    // 考试先显示，物理实验后台完成后再追加
    this.extraEvents = list;
    // 2) 物理实验：优先读登录预加载写入的缓存（周次/星期/节次），没有再后台补拉一次
    let physics: ExtraEventItem[] = this.physicsFromCache();
    if (physics.length === 0 && !physicsPreloadTried) {
      physicsPreloadTried = true;
      try {
        await ExperimentService.getInstance().preloadDirect();
      } catch (e) {
      }
      physics = this.physicsFromCache();
    }
    for (const ev of physics) {
      list.push(ev);
    }
    if (physics.length > 0) {
      this.extraEvents = list;
    }
  }

  private examEvent(e: ExamItemModel): ExtraEventItem | null {
    // KSSJMS 形如 "2026-04-22 13:00-15:00(星期三)"
    const m: RegExpExecArray | null =
      /^(\d{4})-(\d{1,2})-(\d{1,2})\s+(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})/.exec(e.kssjms);
    if (m === null) {
      return null;
    }
    const y: number = Number(m[1]);
    const mo: number = Number(m[2]);
    const d: number = Number(m[3]);
    const start: Date = new Date(y, mo - 1, d, Number(m[4]), Number(m[5]));
    const end: Date = new Date(y, mo - 1, d, Number(m[6]), Number(m[7]));
    const ev: ExtraEventItem = new ExtraEventItem();
    ev.name = e.kcm.length > 0 ? e.kcm : e.ksmc;
    if (e.ksmc.length > 0 && e.ksmc !== e.kcm) {
      ev.name = e.kcm + ' ' + e.ksmc;
    }
    ev.place = e.jasmc;
    if (e.zw.length > 0) {
      ev.place = ev.place.length > 0 ? ev.place + ' ' + e.zw : e.zw;
    }
    ev.week = this.weekIndexOf(start);
    ev.day = start.getDay() === 0 ? 7 : start.getDay();
    ev.startRow = this.timeToRow(start.getHours() * 60 + start.getMinutes());
    ev.endRow = this.timeToRow(end.getHours() * 60 + end.getMinutes());
    if (ev.endRow <= ev.startRow) {
      ev.endRow = ev.startRow + 1;
    }
    ev.colorKey = '考试_' + e.kcm;
    ev.sourceExam = e;
    return ev;
  }

  private physicsFromCache(): ExtraEventItem[] {
    const raw: string = PreferenceUtil.getString('sysj_exp_cache');
    if (raw.length === 0) {
      return [];
    }
    const out: ExtraEventItem[] = [];
    try {
      const obj: Record<string, Object> = JSON.parse(raw) as Record<string, Object>;
      const data: Object[] = obj['data'] as Object[];
      for (const o of data) {
        const r: Record<string, string> = o as Record<string, string>;
        const week: number = Number(r['__week'] || '0');
        const day: number = Number(r['weekday'] || '0');
        const s: number = Number(r['startSection'] || '0');
        const e: number = Number(r['endSection'] || '0');
        if (week < 1 || day < 1 || day > 7 || s < 1 || e < s) {
          continue;
        }
        const ev: ExtraEventItem = new ExtraEventItem();
        ev.name = r['experimentName'] || '';
        ev.place = r['lab'] || '';
        ev.week = week;
        ev.day = day;
        ev.startRow = s - 1;
        ev.endRow = e;
        ev.colorKey = '实验_' + ev.name + '_' + ev.place;
        out.push(ev);
      }
    } catch (e) {
      return [];
    }
    return out;
  }

  private weekIndexOf(d: Date): number {
    const start: Date = SemesterUtil.getSemesterStartDate(SemesterUtil.getCurrentSemesterCode());
    const diff: number = Math.floor((d.getTime() - start.getTime()) / 86400000);
    const w: number = Math.floor(diff / 7) + 1;
    return Math.max(1, w);
  }

  // 第 section 节课的顶部行坐标（午休/晚休占空隙，行高以 1 节课为 1）
  private sectionTopRow(section: number): number {
    if (section <= 4) {
      return section - 1;
    }
    if (section <= 8) {
      return section - 1 + BREAK_RATIO;
    }
    return section - 1 + 2 * BREAK_RATIO;
  }

  // 时钟分钟 → 网格行（小数）：按节次时间线性映射，午休/晚休段映射到对应空隙
  private timeToRow(timeMin: number): number {
    const count: number = 11;
    const first: number = this.parseClock(SYSJ_SECTION_TIMES[0]);
    if (timeMin < first) {
      return 0;
    }
    for (let i: number = 1; i <= count; i++) {
      const start: number = this.parseClock(SYSJ_SECTION_TIMES[(i - 1) * 2]);
      const end: number = this.parseClock(SYSJ_SECTION_TIMES[(i - 1) * 2 + 1]);
      if (timeMin >= start && timeMin <= end) {
        return this.sectionTopRow(i) + (timeMin - start) / (end - start);
      }
      if (i < count) {
        const nextStart: number = this.parseClock(SYSJ_SECTION_TIMES[i * 2]);
        if (timeMin > end && timeMin < nextStart) {
          const ratio: number = (timeMin - end) / (nextStart - end);
          // 午休（第4节后 12:00-14:00）
          if (i === 4) {
            return 4 + ratio * BREAK_RATIO;
          }
          // 晚休（第8节后 17:30-19:00）
          if (i === 8) {
            return 8 + BREAK_RATIO + ratio * BREAK_RATIO;
          }
          // 小节间休息：折入下一节顶部
          return this.sectionTopRow(i + 1);
        }
      }
    }
    return count + 2 * BREAK_RATIO;
  }

  private extraEventsFor(day: number, week: number): ExtraEventItem[] {
    const list: ExtraEventItem[] = [];
    for (const ev of this.extraEvents) {
      if (ev.day === day && ev.week === week) {
        list.push(ev);
      }
    }
    return list;
  }

  private weekHasEvents(week: number): boolean {
    for (let d: number = 1; d <= 7; d++) {
      if (this.dayCourses(d, week).length > 0) {
        return true;
      }
    }
    for (const ev of this.extraEvents) {
      if (ev.week === week) {
        return true;
      }
    }
    return this.customClasses.length > 0;
  }

  // ==================== 自定义课程 ====================

  private loadCustom(): void {
    this.customClasses = [];
    const raw: string = PreferenceUtil.getString('custom_classes');
    if (raw.length === 0) {
      return;
    }
    try {
      const list: Object[] = JSON.parse(raw) as Object[];
      for (const o of list) {
        const r: Record<string, Object> = o as Record<string, Object>;
        const item: CustomClassItem = new CustomClassItem();
        item.name = String(r['name'] ?? '');
        item.teacher = String(r['teacher'] ?? '');
        item.room = String(r['room'] ?? '');
        item.day = Number(r['day'] ?? 1);
        item.start = Number(r['start'] ?? 1);
        item.end = Number(r['end'] ?? 2);
        this.customClasses.push(item);
      }
    } catch (e) {
      this.customClasses = [];
    }
  }

  private saveCustom(): void {
    if (this.addName.trim().length === 0) {
      ToastUtil.show('请输入课程名称');
      return;
    }
    if (this.addStart > this.addEnd) {
      ToastUtil.show('开始节次不能晚于结束节次');
      return;
    }
    const item: CustomClassItem = new CustomClassItem();
    item.name = this.addName.trim();
    item.teacher = this.addTeacher.trim();
    item.room = this.addRoom.trim();
    item.day = this.addDay;
    item.start = this.addStart;
    item.end = this.addEnd;
    this.customClasses.push(item);
    PreferenceUtil.putString('custom_classes', JSON.stringify(this.customClasses));
    this.showAddClass = false;
    this.addName = '';
    this.addTeacher = '';
    this.addRoom = '';
    ToastUtil.show('自定义课程已添加');
  }

  // ==================== 时间/分块计算 ====================

  private sectionStartTime(section: number): string {
    const idx: number = (section - 1) * 2;
    return idx < SYSJ_SECTION_TIMES.length ? SYSJ_SECTION_TIMES[idx] : '';
  }

  private sectionEndTime(section: number): string {
    const idx: number = (section - 1) * 2 + 1;
    return idx < SYSJ_SECTION_TIMES.length ? SYSJ_SECTION_TIMES[idx] : '';
  }

  private parseClock(text: string): number {
    const parts: string[] = text.split(':');
    return parseInt(parts[0]) * 60 + parseInt(parts[1]);
  }

  private weekDates(week: number): Date[] {
    const semCode: string = SemesterUtil.getCurrentSemesterCode();
    const start: Date = SemesterUtil.getSemesterStartDate(semCode);
    const first: Date = new Date(start.getTime() + (week - 1) * 7 * 86400000);
    const list: Date[] = [];
    for (let i: number = 0; i < 7; i++) {
      list.push(new Date(first.getTime() + i * 86400000));
    }
    return list;
  }

  private isToday(d: Date): boolean {
    const now: Date = new Date();
    return d.getMonth() === now.getMonth() && d.getDate() === now.getDate();
  }

  private dayCourses(day: number, week: number): ClassItemModel[] {
    const list: ClassItemModel[] = [];
    for (const c of this.courses) {
      if (c.skxq === day.toString() && c.skzc.length >= week && c.skzc.charAt(week - 1) === '1') {
        list.push(c);
      }
    }
    list.sort((a: ClassItemModel, b: ClassItemModel) => parseInt(a.ksjc) - parseInt(b.ksjc));
    return list;
  }

  private customForDay(day: number): CustomClassItem[] {
    const list: CustomClassItem[] = [];
    for (const c of this.customClasses) {
      if (c.day === day) {
        list.push(c);
      }
    }
    return list;
  }

  // 该周该天该时间段是否有课（周条圆点用）
  private weekSlotOccupied(week: number, day: number, slotStart: number, slotStop: number): boolean {
    for (const c of this.courses) {
      if (c.skxq !== day.toString() || c.skzc.length < week || c.skzc.charAt(week - 1) !== '1') {
        continue;
      }
      const s: number = parseInt(c.ksjc);
      const e: number = parseInt(c.jsjc);
      if (s <= slotStop && e >= slotStart) {
        return true;
      }
    }
    return false;
  }

  private dotDay(i: number): number {
    return (i - 1) % 5 + 1;
  }

  private dotTime(i: number): number {
    return Math.floor((i - 1) / 5) + 1;
  }

  private slotRangeOf(slot: number): number[] {
    if (slot === 1) return [1, 2];
    if (slot === 2) return [3, 4];
    if (slot === 3) return [5, 6];
    if (slot === 4) return [7, 8];
    return [9, 11];
  }

  private courseStart(course: ClassItemModel): number {
    return parseInt(course.ksjc);
  }

  private courseStop(course: ClassItemModel): number {
    return parseInt(course.jsjc);
  }

  private customStart(item: CustomClassItem): number {
    return item.start;
  }

  private customStop(item: CustomClassItem): number {
    return item.end;
  }

  private dateAt(week: number, day: number): Date {
    return this.weekDates(week)[day - 1];
  }

  private todayIndex(): number {
    return new Date().getDay() === 0 ? 7 : new Date().getDay();
  }

  private detailColor(): string {
    if (this.detailItem !== null && this.detailItem !== undefined) {
      return this.colorOf(this.detailSafeItem().kch);
    }
    return '#3f5f90';
  }

  // 详情文字/图标颜色：亮色课程（如浅黄）在浅底上看不清，改用深灰
  private detailTextColor(): string {
    const base: string = this.detailColor();
    return this.isLightColor(base) ? '#333333' : base;
  }

  // 判断颜色是否偏亮（RGB 均值高于阈值则视为浅色）
  private isLightColor(hex: string): boolean {
    if (hex.length < 7) {
      return false;
    }
    const r: number = parseInt(hex.substring(1, 3), 16);
    const g: number = parseInt(hex.substring(3, 5), 16);
    const b: number = parseInt(hex.substring(5, 7), 16);
    if (isNaN(r) || isNaN(g) || isNaN(b)) {
      return false;
    }
    return (r * 299 + g * 587 + b * 114) / 1000 > 205;
  }

  private detailSafeItem(): ClassItemModel {
    return this.detailItem as ClassItemModel;
  }

  private openDetail(item: ClassItemModel): void {
    this.detailItem = item;
    this.showDetail = true;
  }

  private openExamDetail(item: ExamItemModel): void {
    this.detailExam = item;
    this.showExamDetail = true;
  }

  private examDetailSafeItem(): ExamItemModel {
    return this.detailExam as ExamItemModel;
  }

  private examColor(): string {
    return this.colorOf('考试_' + this.examDetailSafeItem().kcm);
  }

  // 考试详情文字/图标颜色：亮色主题（如浅黄）在浅底上看不清，改用深灰
  private examTextColor(): string {
    const base: string = this.examColor();
    return this.isLightColor(base) ? '#333333' : base;
  }

  private switchWeek(w: number): void {
    this.week = w;
    this.scrollWeekChips(w);
    try {
      this.swiperController.changeIndex(w - 1, true);
    } catch (e) {
    }
  }

  private scrollWeekChips(w: number): void {
    const chipWidth: number = 66;
    const offset: number = Math.max(0, (w - 1) * chipWidth - (this.gridW - LEFT_ROW) / 2 + chipWidth / 2);
    try {
      // 平滑滚动到选中周，避免跳变
      this.weekScroller.scrollTo({
        xOffset: offset,
        yOffset: 0,
        animation: { duration: 320, curve: Curve.EaseInOut }
      });
    } catch (e) {
    }
  }

  // 让第 w 周出现在周条可视区最左边的第一个块（打开页面时的默认定位）
  private scrollWeekChipsToStart(w: number): void {
    // chip 宽 68 + margin right 2 = 70；Row 左侧 padding 12
    const chipStep: number = 70;
    const offset: number = Math.max(0, 12 + (w - 1) * chipStep);
    try {
      this.weekScroller.scrollTo({
        xOffset: offset,
        yOffset: 0,
        animation: { duration: 320, curve: Curve.EaseInOut }
      });
    } catch (e) {
    }
  }

  // ==================== 顶部周条 ====================

  @Builder
  weekChips() {
    Scroll(this.weekScroller) {
      Row() {
        ForEach(range(this.maxWeek), (w: number) => {
          Column() {
            Text('第 ' + w.toString() + ' 周')
              .fontSize(12)
              .fontColor(this.week === w ? '#3f5f90' : '#182431')
              .fontWeight(this.week === w ? FontWeight.Bold : FontWeight.Normal)
            // 5x5 圆点：周一~周五 × 5 个时间段
            Grid() {
              ForEach(range(25), (i: number) => {
                GridItem() {
                  if (this.weekSlotOccupied(w, this.dotDay(i),
                    this.slotRangeOf(this.dotTime(i))[0],
                    this.slotRangeOf(this.dotTime(i))[1])) {
                    Circle()
                      .width(6)
                      .height(6)
                      .fill('#3f5f90')
                  } else {
                    // 无课：浅蓝色实心圆点
                    Circle()
                      .width(6)
                      .height(6)
                      .fill('#3f5f90')
                      .opacity(0.2)
                  }
                }
              }, (i: number) => 'dot' + w.toString() + '_' + i.toString())
            }
            .columnsTemplate('repeat(5, 1fr)')
            .rowsTemplate('repeat(5, 1fr)')
            .columnsGap(2)
            .rowsGap(2)
            .width(52)
            .height(52)
            .margin({ top: 3 })
          }
          .width(68)
          .padding({ left: 6, right: 6, top: 5, bottom: 5 })
          .backgroundColor(this.week === w ? '#E8EFFB' : '#00000000')
          .borderRadius(8)
          .margin({ right: 2 })
          .onClick(() => {
            this.switchWeek(w);
          })
        }, (w: number) => w.toString())
      }
      .padding({ left: 12, right: 12, top: 4, bottom: 4 })
    }
    .scrollable(ScrollDirection.Horizontal)
    .scrollBar(BarState.Off)
    .width('100%')
    .height(WEEK_BAR_H)
  }

  // ==================== 日期行 ====================

  @Builder
  dateDaysRow(week: number) {
    Row() {
      ForEach(this.weekDates(week), (d: Date) => {
        Column() {
          Text('周' + (d.getDay() === 0 ? '日' : '一二三四五六'.charAt(d.getDay() - 1)))
            .fontSize(13)
            .fontColor('#182431')
          Text(d.getDate().toString())
            .fontSize(12)
            .fontWeight(this.isToday(d) ? FontWeight.Bold : FontWeight.Normal)
            .fontColor(this.isToday(d) ? '#ffffff' : '#182431')
            .width(26)
            .height(20)
            .textAlign(TextAlign.Center)
            .backgroundColor(this.isToday(d) ? '#3f5f90' : '#00000000')
            .borderRadius(8)
            .margin({ top: 2 })
        }
        .width(this.blockWidth())
        .justifyContent(FlexAlign.Center)
      }, (d: Date) => d.toDateString())
    }
    .width(this.gridW - LEFT_ROW)
    .height(MID_ROW_HEIGHT)
    .padding({ top: 5, bottom: 5 })
    .backgroundColor('#ffffff')
  }

  // ==================== 左列节次 ====================

  @Builder
  leftColumn() {
    Column() {
      // 上午 1-4 节
      ForEach(range(4), (sec: number) => {
        this.sectionLabel(sec)
      }, (sec: number) => 'a' + sec.toString())
      // 午休空隙
      Text('午休')
        .fontSize(8)
        .fontColor('#99A2AF')
        .width(LEFT_ROW)
        .height(this.rowH * BREAK_RATIO)
        .textAlign(TextAlign.Center)
      // 下午 5-8 节
      ForEach(range(4), (sec: number) => {
        this.sectionLabel(sec + 4)
      }, (sec: number) => 'b' + sec.toString())
      // 晚休空隙
      Text('晚休')
        .fontSize(8)
        .fontColor('#99A2AF')
        .width(LEFT_ROW)
        .height(this.rowH * BREAK_RATIO)
        .textAlign(TextAlign.Center)
      // 晚间 9-11 节
      ForEach(range(3), (sec: number) => {
        this.sectionLabel(sec + 8)
      }, (sec: number) => 'c' + sec.toString())
    }
    .width(LEFT_ROW)
    .height(this.gridH)
    .backgroundColor('#EEF1F6')
  }

  @Builder
  sectionLabel(sec: number) {
    Column() {
      Text(sec.toString())
        .fontSize(13)
        .fontColor('#182431')
      Text(this.sectionStartTime(sec))
        .fontSize(8)
        .fontColor('#667085')
        .margin({ top: 1 })
      Text(this.sectionEndTime(sec))
        .fontSize(8)
        .fontColor('#667085')
    }
    .width(LEFT_ROW)
    .height(this.rowH)
    .justifyContent(FlexAlign.Center)
  }

  // ==================== 课程卡 ====================

  @Builder
  courseCard(course: ClassItemModel, day: number, week: number) {
    Stack() {
      // 浅色实底 + 同色系略深描边 + 大圆角
      Column()
        .width('100%')
        .height('100%')
        .backgroundColor(this.cardInner(this.colorOf(course.kch)))
        .borderRadius(8)
        .border({ width: 2, color: this.cardBorder(this.colorOf(course.kch)) })
      // 文字：顶部左对齐，课程名 → 教室
      Column() {
        Text(course.kcm)
          .fontSize(12)
          .fontColor('#1F1F1F')
          .fontWeight(FontWeight.Medium)
          .maxLines(3)
          .textOverflow({ overflow: TextOverflow.Ellipsis })
        Text('@' + (course.jasmc.length > 0 ? course.jasmc : '未知教室'))
          .fontSize(10)
          .fontColor('#333333')
          .maxLines(1)
          .textOverflow({ overflow: TextOverflow.Ellipsis })
          .margin({ top: 2 })
      }
      .width('100%')
      .padding({ left: 4, right: 4, top: 4 })
      .alignItems(HorizontalAlign.Start)
    }
    .width(this.blockWidth() - 2)
    .height((this.courseStop(course) - this.courseStart(course) + 1) * this.rowH - 2)
    .position({
      x: this.blockWidth() * (day - 1) + 1,
      y: this.sectionTopRow(this.courseStart(course)) * this.rowH + 1
    })
    .clip(true)
    .onClick(() => {
      this.openDetail(course);
    })
  }

  @Builder
  customCard(item: CustomClassItem, day: number) {
    Stack() {
      // 与课程卡同款：浅色实底 + 描边 + 大圆角
      Column()
        .width('100%')
        .height('100%')
        .backgroundColor(this.cardInner(CUSTOM_COLOR))
        .borderRadius(8)
        .border({ width: 2, color: this.cardBorder(CUSTOM_COLOR) })
      Column() {
        Text(item.name)
          .fontSize(11)
          .fontColor('#1F1F1F')
          .fontWeight(FontWeight.Medium)
          .maxLines(3)
          .textOverflow({ overflow: TextOverflow.Ellipsis })
        Text('@自定义')
          .fontSize(10)
          .fontColor('#333333')
          .margin({ top: 2 })
      }
      .width('100%')
      .padding({ left: 4, right: 4, top: 4 })
      .alignItems(HorizontalAlign.Start)
    }
    .width(this.blockWidth() - 2)
    .height((this.customStop(item) - this.customStart(item) + 1) * this.rowH - 2)
    .position({
      x: this.blockWidth() * (day - 1) + 1,
      y: this.sectionTopRow(this.customStart(item)) * this.rowH + 1
    })
    .clip(true)
  }

  // 考试 / 物理实验卡片：与普通课程同款样式，只占对应时间段
  @Builder
  extraCard(ev: ExtraEventItem, day: number) {
    Stack() {
      Column()
        .width('100%')
        .height('100%')
        .backgroundColor(this.cardInner(this.colorOf(ev.colorKey)))
        .borderRadius(8)
        .border({ width: 2, color: this.cardBorder(this.colorOf(ev.colorKey)) })
      Column() {
        Text(ev.name)
          .fontSize(12)
          .fontColor('#1F1F1F')
          .fontWeight(FontWeight.Medium)
          .maxLines(3)
          .textOverflow({ overflow: TextOverflow.Ellipsis })
        Text('@' + (ev.place.length > 0 ? ev.place : '未知教室'))
          .fontSize(10)
          .fontColor('#333333')
          .maxLines(1)
          .textOverflow({ overflow: TextOverflow.Ellipsis })
          .margin({ top: 2 })
      }
      .width('100%')
      .padding({ left: 4, right: 4, top: 4 })
      .alignItems(HorizontalAlign.Start)
    }
    .width(this.blockWidth() - 2)
    .height((ev.endRow - ev.startRow) * this.rowH - 2)
    .position({
      x: this.blockWidth() * (day - 1) + 1,
      y: ev.startRow * this.rowH + 1
    })
    .clip(true)
    .onClick(() => {
      if (ev.sourceExam !== null && ev.sourceExam !== undefined) {
        this.openExamDetail(ev.sourceExam);
      }
    })
  }

  // ==================== 网格主体 ====================

  @Builder
  gridContent(week: number) {
    Stack() {
      ForEach(range(7), (day: number) => {
        if (this.isToday(this.dateAt(week, day))) {
          Column()
            .width(this.blockWidth())
            .height(this.gridH)
            .backgroundColor('#3f5f90')
            .opacity(0.06)
            .position({ x: this.blockWidth() * (day - 1), y: 0 })
        }
      }, (day: number) => 'hl' + day.toString())

      // 课程
      ForEach(range(7), (day: number) => {
        ForEach(this.dayCourses(day, week), (course: ClassItemModel) => {
          this.courseCard(course, day, week)
        }, (course: ClassItemModel) => course.kxh + '_' + course.ksjc + '_' + day.toString())

        // 考试 / 物理实验映射
        ForEach(this.extraEventsFor(day, week), (ev: ExtraEventItem) => {
          this.extraCard(ev, day)
        }, (ev: ExtraEventItem) => ev.colorKey + '_' + ev.week.toString() + '_' + ev.day.toString() + '_' + ev.startRow.toString())
      }, (day: number) => 'd' + day.toString())

      // 自定义课程
      ForEach(range(7), (day: number) => {
        ForEach(this.customForDay(day), (item: CustomClassItem) => {
          this.customCard(item, day)
        }, (item: CustomClassItem) => 'c_' + item.name + item.day.toString() + item.start.toString())
      }, (day: number) => 'cd' + day.toString())

      // 当前时间指示线（今天且课表时间范围内）
      if (this.currentTimeRow() > 0 && this.currentTimeRow() < SECTION_ROWS + 2 * BREAK_RATIO) {
        Column() {
          Text(this.nowClock())
            .fontSize(7)
            .fontColor('#ffffff')
            .padding({ left: 3, right: 3, top: 1, bottom: 1 })
            .backgroundColor('#3f5f90')
            .borderRadius(4)
            .position({ x: this.blockWidth() * (this.todayIndex() - 1), y: -8 })
          Row()
            .width(this.gridW - LEFT_ROW)
            .height(1)
            .backgroundColor('#3f5f90')
            .opacity(0.9)
        }
        .width('100%')
        .height(0)
        .position({ x: 0, y: this.currentTimeRow() * this.rowH })
      }

      // 空态
      if (!this.weekHasEvents(week)) {
        Column() {
          Text('本周没有课程')
            .fontSize(14)
            .fontColor('#667085')
            .margin({ top: this.rowH * 8 })
          Button('添加课程信息')
            .fontSize(13)
            .height(36)
            .backgroundColor('#3f5f90')
            .fontColor('#ffffff')
            .margin({ top: 12 })
            .onClick(() => {
              this.showAddClass = true;
            })
        }
        .width(this.gridW - LEFT_ROW)
        .position({ x: 0, y: 0 })
      }
    }
    .width(this.gridW - LEFT_ROW)
    .height(this.gridH)
    .backgroundColor('#ffffff')
  }

  private nowClock(): string {
    const now: Date = new Date();
    const h: string = now.getHours() < 10 ? '0' + now.getHours().toString() : now.getHours().toString();
    const m: string = now.getMinutes() < 10 ? '0' + now.getMinutes().toString() : now.getMinutes().toString();
    return h + ':' + m;
  }

  private currentTimeRow(): number {
    return this.timeToRow(new Date().getHours() * 60 + new Date().getMinutes());
  }

  @Builder
  weekSwipePage(week: number) {
    Column() {
      this.dateDaysRow(week)
      this.gridContent(week)
    }
    .width(this.gridW - LEFT_ROW)
    .height(MID_ROW_HEIGHT + this.gridH)
  }

  // ==================== 菜单 ====================

  @Builder
  menuCard() {
    Column() {
      this.menuItem('查看未安排课程信息', 'A')
      this.menuItem('查看课程安排调整信息', 'B')
      this.menuItem('添加课程信息', 'C')
      this.menuItem('切换课程表学期', 'S')
      this.menuItem('刷新日程表', 'I')
    }
    .width(210)
    .backgroundColor('#ffffff')
    .borderRadius(10)
    .shadow({ radius: 8, color: '#33000000', offsetY: 3 })
    .clip(true)
  }

  @Builder
  menuItem(label: string, action: string) {
    Text(label)
      .fontSize(14)
      .fontColor('#182431')
      .width('100%')
      .padding({ left: 16, right: 16, top: 12, bottom: 12 })
      .onClick(() => {
        this.showMenu = false;
        this.menuAction(action);
      })
  }

  private menuAction(action: string): void {
    if (action === 'A') {
      this.dialogKind = 'A';
    } else if (action === 'B') {
      this.dialogKind = 'B';
    } else if (action === 'C') {
      this.showAddClass = true;
    } else if (action === 'S') {
      this.openSemesterDialog();
    } else if (action === 'I') {
      this.loadData(true);
    }
  }

  private openSemesterDialog(): void {
    // 年份范围：2015 ~ 当前年+2，保证可选的学年足够
    const currentYear: number = new Date().getFullYear();
    this.semesterYears = [];
    for (let y: number = 2015; y <= currentYear + 2; y++) {
      this.semesterYears.push(y.toString());
    }
    // 解析当前学期，定位滚轮初始值
    const code: string = SemesterUtil.getCurrentSemesterCode();
    const parts: string[] = code.split('-');
    let y1: number = parseInt(parts[0]);
    let term: number = parseInt(parts[2]);
    if (isNaN(y1)) {
      y1 = new Date().getFullYear();
    }
    if (isNaN(term) || term < 1 || term > 3) {
      term = 1;
    }
    this.semesterStartYear = y1;
    this.semesterEndYear = y1 + 1;
    this.semesterTerm = term;
    const startIdx: number = Math.max(0, this.semesterYears.indexOf(y1.toString()));
    this.semesterStartYearIndex = startIdx;
    this.semesterEndYearIndex = Math.max(0, this.semesterYears.indexOf((y1 + 1).toString()));
    this.semesterTermIndex = term - 1;
    this.showSemesterDialog = true;
  }

  private saveSemester(): void {
    const code: string = this.semesterStartYear + '-' + this.semesterEndYear + '-' + this.semesterTerm;
    PreferenceUtil.putString('current_semester', code);
    this.semesterText = SemesterUtil.formatSemester(code);
    this.showSemesterDialog = false;
    this.loadData(true);
    ToastUtil.show('学期已切换');
  }

  private changeItems(): string[] {
    const items: string[] = [];
    for (const c of this.changes) {
      // 原日期 → 新日期 某节课，例如：9月30日 周二 3-4节 → 10月2日 周四 3-4节
      const orig: string = (c.originalDate.length > 0 ? c.originalDate + ' ' : '') +
        c.originalDay + ' ' + c.originalSection + '节';
      const nw: string = (c.newDate.length > 0 ? c.newDate + ' ' : '') +
        c.newDay + ' ' + c.newSection + '节';
      items.push(c.type + ' · ' + c.courseName + '\n' + orig + ' → ' + nw);
    }
    return items;
  }

  // ==================== 弹窗 ====================

  @Builder
  listDialog(title: string, items: string[], emptyText: string) {
    Column() {
      Row() {
        Text(title)
          .fontSize(16)
          .fontWeight(FontWeight.Bold)
          .fontColor('#182431')
        Blank()
        Text('✕')
          .fontSize(18)
          .fontColor('#999999')
          .onClick(() => {
            this.dialogKind = '';
          })
      }
      .width('100%')
      .margin({ bottom: 10 })
      if (items.length === 0) {
        Text(emptyText)
          .fontSize(14)
          .fontColor('#667085')
          .margin({ top: 24, bottom: 24 })
      } else {
        Scroll() {
          Column() {
            ForEach(items, (item: string) => {
              Text(item)
                .fontSize(13)
                .fontColor('#182431')
                .lineHeight(20)
                .width('100%')
                .padding({ left: 10, right: 10, top: 9, bottom: 9 })
                .backgroundColor('#f7f7ff')
                .borderRadius(8)
                .margin({ bottom: 6 })
            }, (item: string) => item)
          }
          .width('100%')
        }
        .width('100%')
        .height(320)
        .scrollBar(BarState.Off)
      }
    }
    .width('86%')
    .padding(18)
    .backgroundColor('#ffffff')
    .borderRadius(16)
  }

  @Builder
  courseDetailDialog() {
    Column() {
      Row() {
        Text('课程详情')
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
      if (this.detailItem !== null) {
                Column() {
          Text(this.detailSafeItem().kcm)
            .fontSize(18)
            .fontColor(this.detailTextColor())
            .fontWeight(FontWeight.Medium)
            .width('100%')
          if (this.detailSafeItem().kch.length > 0) {
            Text(this.detailSafeItem().kch + ' | 班级号 ' + this.detailSafeItem().kxh)
              .fontSize(12)
              .fontColor(this.detailTextColor())
              .margin({ top: 4 })
              .width('100%')
          }
          Row() {
            Image($r('app.media.account'))
              .width(18)
              .height(18)
              .fillColor(this.detailTextColor())
              .margin({ right: 8 })
            Text(this.detailSafeItem().skjs.length > 0 ? this.detailSafeItem().skjs : '未知教师')
              .fontSize(15)
              .fontColor(this.detailTextColor())
              .layoutWeight(1)
            Image($r('app.media.place'))
              .width(18)
              .height(18)
              .fillColor(this.detailTextColor())
              .margin({ right: 8 })
            Text(this.detailSafeItem().jasmc.length > 0 ? this.detailSafeItem().jasmc : '未知教室')
              .fontSize(15)
              .fontColor(this.detailTextColor())
              .layoutWeight(1)
          }
          .width('100%')
          .margin({ top: 10 })
          Row() {
            Image($r('app.media.time'))
              .width(18)
              .height(18)
              .fillColor(this.detailTextColor())
              .margin({ right: 8 })
            Text('周' + (parseInt(this.detailSafeItem().skxq) === 7 ? '日' : '一二三四五六'.charAt(parseInt(this.detailSafeItem().skxq) - 1)) +
              ' 第' + this.detailSafeItem().ksjc + '节到第' + this.detailSafeItem().jsjc + '节 ' +
              this.sectionStartTime(parseInt(this.detailSafeItem().ksjc)) + '-' +
              this.sectionEndTime(parseInt(this.detailSafeItem().jsjc)))
              .fontSize(14)
              .fontColor(this.detailTextColor())
              .layoutWeight(1)
          }
          .width('100%')
          .margin({ top: 8 })

          // 周次圆点
          Grid() {
            ForEach(range(20), (i: number) => {
              GridItem() {
                Stack({ alignContent: Alignment.Center }) {
                  Circle()
                    .width(22)
                    .height(22)
                    .fill(this.detailSafeItem().skzc.length >= i && this.detailSafeItem().skzc.charAt(i - 1) === '1'
                      ? '#' + '40' + this.detailColor().substring(1)
                      : '#00000000')
                    .stroke(i === this.week ? this.detailColor() : '#00000000')
                    .strokeWidth(i === this.week ? 2 : 0)
                  Text(i.toString())
                    .fontSize(10)
                    .fontColor(this.detailSafeItem().skzc.length >= i && this.detailSafeItem().skzc.charAt(i - 1) === '1'
                      ? '#182431'
                      : '#99A2AF')
                }
                .width('100%')
                .height(26)
              }
            }, (i: number) => i.toString())
          }
          .columnsTemplate('repeat(10, 1fr)')
          .columnsGap(2)
          .rowsGap(4)
          .height(110)
          .width('100%')
          .margin({ top: 10 })
        }
        .width('100%')
        .padding(14)
        .backgroundColor('#' + '1A' + this.detailColor().substring(1))
        .borderRadius(12)
      }
    }
    .width('88%')
    .padding(18)
    .backgroundColor('#ffffff')
    .borderRadius(16)
  }

  @Builder
  examDetailDialog() {
    Column() {
      Row() {
        Text('考试详情')
          .fontSize(16)
          .fontWeight(FontWeight.Bold)
          .fontColor('#182431')
        Blank()
        Text('✕')
          .fontSize(18)
          .fontColor('#999999')
          .onClick(() => {
            this.showExamDetail = false;
          })
      }
      .width('100%')
      .margin({ bottom: 10 })
      if (this.detailExam !== null && this.detailExam !== undefined) {
        Column() {
          Text(this.examDetailSafeItem().kcm.length > 0 ? this.examDetailSafeItem().kcm : this.examDetailSafeItem().ksmc)
            .fontSize(18)
            .fontColor(this.examTextColor())
            .fontWeight(FontWeight.Medium)
            .width('100%')
          if (this.examDetailSafeItem().ksmc.length > 0) {
            Text(this.examDetailSafeItem().ksmc)
              .fontSize(12)
              .fontColor(this.examTextColor())
              .margin({ top: 4 })
              .width('100%')
          }
          Row() {
            Image($r('app.media.place'))
              .width(18)
              .height(18)
              .fillColor(this.examTextColor())
              .margin({ right: 8 })
            Text('教室：' + (this.examDetailSafeItem().jasmc.length > 0 ? this.examDetailSafeItem().jasmc : '未知教室'))
              .fontSize(15)
              .fontColor(this.examTextColor())
              .layoutWeight(1)
          }
          .width('100%')
          .margin({ top: 10 })
          Row() {
            Image($r('app.media.account'))
              .width(18)
              .height(18)
              .fillColor(this.examTextColor())
              .margin({ right: 8 })
            Text('座位号：' + (this.examDetailSafeItem().zw.length > 0 ? this.examDetailSafeItem().zw : '未指定'))
              .fontSize(15)
              .fontColor(this.examTextColor())
              .layoutWeight(1)
          }
          .width('100%')
          .margin({ top: 8 })
          Row() {
            Image($r('app.media.time'))
              .width(18)
              .height(18)
              .fillColor(this.examTextColor())
              .margin({ right: 8 })
            Text(this.examDetailSafeItem().kssjms.length > 0 ? this.examDetailSafeItem().kssjms : this.examDetailSafeItem().ksrq)
              .fontSize(14)
              .fontColor(this.examTextColor())
              .layoutWeight(1)
          }
          .width('100%')
          .margin({ top: 8 })
        }
        .width('100%')
        .padding(14)
        .backgroundColor('#' + '1A' + this.examColor().substring(1))
        .borderRadius(12)
      }
    }
    .width('88%')
    .padding(18)
    .backgroundColor('#ffffff')
    .borderRadius(16)
  }

  @Builder
  addClassDialog() {
    Column() {
      Row() {
        Text('添加课程信息')
          .fontSize(16)
          .fontWeight(FontWeight.Bold)
          .fontColor('#182431')
        Blank()
        Text('✕')
          .fontSize(18)
          .fontColor('#999999')
          .onClick(() => {
            this.showAddClass = false;
          })
      }
      .width('100%')
      .margin({ bottom: 10 })
      TextInput({ placeholder: '课程名称', text: this.addName })
        .width('100%')
        .height(40)
        .fontSize(14)
        .backgroundColor('#f7f7ff')
        .borderRadius(8)
        .padding({ left: 10, right: 10 })
        .margin({ bottom: 8 })
        .onChange((v: string) => {
          this.addName = v;
        })
      TextInput({ placeholder: '教师（可选）', text: this.addTeacher })
        .width('100%')
        .height(40)
        .fontSize(14)
        .backgroundColor('#f7f7ff')
        .borderRadius(8)
        .padding({ left: 10, right: 10 })
        .margin({ bottom: 8 })
        .onChange((v: string) => {
          this.addTeacher = v;
        })
      TextInput({ placeholder: '教室（可选）', text: this.addRoom })
        .width('100%')
        .height(40)
        .fontSize(14)
        .backgroundColor('#f7f7ff')
        .borderRadius(8)
        .padding({ left: 10, right: 10 })
        .margin({ bottom: 8 })
        .onChange((v: string) => {
          this.addRoom = v;
        })
      Row() {
        Text('星期')
          .fontSize(13)
          .fontColor('#667085')
        ForEach(range(7), (d: number) => {
          Text(d === 7 ? '日' : d.toString())
            .fontSize(13)
            .fontColor(this.addDay === d ? '#ffffff' : '#182431')
            .width(32)
            .height(30)
            .textAlign(TextAlign.Center)
            .backgroundColor(this.addDay === d ? '#3f5f90' : '#f7f7ff')
            .borderRadius(6)
            .margin({ left: 4 })
            .onClick(() => {
              this.addDay = d;
            })
        }, (d: number) => 'day' + d.toString())
      }
      .width('100%')
      .margin({ top: 6 })
      Row() {
        Text('节次')
          .fontSize(13)
          .fontColor('#667085')
        Text('开始')
          .fontSize(13)
          .fontColor('#99A2AF')
          .margin({ left: 8 })
        ForEach(range(11), (s: number) => {
          Text(s.toString())
            .fontSize(12)
            .fontColor(this.addStart === s ? '#ffffff' : '#182431')
            .width(28)
            .height(26)
            .textAlign(TextAlign.Center)
            .backgroundColor(this.addStart === s ? '#3f5f90' : '#f7f7ff')
            .borderRadius(5)
            .margin({ left: 3 })
            .onClick(() => {
              this.addStart = s;
            })
        }, (s: number) => 'st' + s.toString())
      }
      .width('100%')
      .margin({ top: 8 })
      Row() {
        Text('结束')
          .fontSize(13)
          .fontColor('#99A2AF')
        ForEach(range(11), (s: number) => {
          Text(s.toString())
            .fontSize(12)
            .fontColor(this.addEnd === s ? '#ffffff' : '#182431')
            .width(28)
            .height(26)
            .textAlign(TextAlign.Center)
            .backgroundColor(this.addEnd === s ? '#3f5f90' : '#f7f7ff')
            .borderRadius(5)
            .margin({ left: 3 })
            .onClick(() => {
              this.addEnd = s;
            })
        }, (s: number) => 'en' + s.toString())
      }
      .width('100%')
      .margin({ top: 8 })
      Row() {
        Button('取消')
          .width(96)
          .height(36)
          .fontSize(14)
          .backgroundColor('#E5E8EA')
          .fontColor('#182431')
          .onClick(() => {
            this.showAddClass = false;
          })
        Button('添加')
          .width(96)
          .height(36)
          .fontSize(14)
          .backgroundColor('#3f5f90')
          .fontColor('#ffffff')
          .margin({ left: 12 })
          .onClick(() => {
            this.saveCustom();
          })
      }
      .margin({ top: 12 })
    }
    .width('90%')
    .padding(18)
    .backgroundColor('#ffffff')
    .borderRadius(16)
  }

  @Builder
  semesterDialog() {
    Column() {
      Text('切换课程表学期')
        .fontSize(16)
        .fontWeight(FontWeight.Bold)
        .fontColor('#182431')
      Text('学年与学期滚动选择')
        .fontSize(12)
        .fontColor('#667085')
        .margin({ top: 6 })

      // 三个滚轮：起始学年 → 结束学年（强制 = 起始+1） → 学期
      Row() {
        // 起始学年
        Column() {
          Text('起始学年')
            .fontSize(12)
            .fontColor('#667085')
            .margin({ bottom: 4 })
          TextPicker({ range: this.semesterYears, selected: this.semesterStartYearIndex })
            .height(150)
            .width(96)
            .textStyle({ color: '#182431', font: { size: 16 } })
            .selectedTextStyle({ color: '#3f5f90', font: { size: 18, weight: FontWeight.Medium } })
            .onChange((value: string | string[], index: number | number[]) => {
              const i: number = Array.isArray(index) ? index[0] : index;
              const y: number = parseInt(this.semesterYears[i]);
              if (!isNaN(y)) {
                this.semesterStartYear = y;
                this.semesterEndYear = y + 1;
                this.semesterStartYearIndex = i;
                // 强制连带滚动结束学年
                this.semesterEndYearIndex = Math.max(0, this.semesterYears.indexOf((y + 1).toString()));
              }
            })
        }
        // 结束学年
        Column() {
          Text('结束学年')
            .fontSize(12)
            .fontColor('#667085')
            .margin({ bottom: 4 })
          TextPicker({ range: this.semesterYears, selected: this.semesterEndYearIndex })
            .height(150)
            .width(96)
            .textStyle({ color: '#182431', font: { size: 16 } })
            .selectedTextStyle({ color: '#3f5f90', font: { size: 18, weight: FontWeight.Medium } })
            .onChange((value: string | string[], index: number | number[]) => {
              // 结束学年被强制 = 起始+1，滚到别的值也立即回弹
              const i: number = Array.isArray(index) ? index[0] : index;
              const y: number = parseInt(this.semesterYears[i]);
              if (!isNaN(y) && y !== this.semesterStartYear + 1) {
                this.semesterEndYearIndex = Math.max(0, this.semesterYears.indexOf((this.semesterStartYear + 1).toString()));
              } else if (!isNaN(y)) {
                this.semesterEndYearIndex = i;
              }
            })
        }
        // 学期
        Column() {
          Text('学期')
            .fontSize(12)
            .fontColor('#667085')
            .margin({ bottom: 4 })
          TextPicker({ range: this.semesterTerms, selected: this.semesterTermIndex })
            .height(150)
            .width(110)
            .textStyle({ color: '#182431', font: { size: 14 } })
            .selectedTextStyle({ color: '#3f5f90', font: { size: 16, weight: FontWeight.Medium } })
            .onChange((value: string | string[], index: number | number[]) => {
              const i: number = Array.isArray(index) ? index[0] : index;
              this.semesterTermIndex = i;
              this.semesterTerm = i + 1;
            })
        }
      }
      .width('100%')
      .justifyContent(FlexAlign.SpaceEvenly)
      .margin({ top: 8 })

      Row() {
        Button('取消')
          .width(96)
          .height(36)
          .fontSize(14)
          .backgroundColor('#E5E8EA')
          .fontColor('#182431')
          .onClick(() => {
            this.showSemesterDialog = false;
          })
        Button('确定')
          .width(96)
          .height(36)
          .fontSize(14)
          .backgroundColor('#3f5f90')
          .fontColor('#ffffff')
          .margin({ left: 12 })
          .onClick(() => {
            this.saveSemester();
          })
      }
      .margin({ top: 16 })
    }
    .width('82%')
    .padding(20)
    .backgroundColor('#ffffff')
    .borderRadius(16)
  }

  // ==================== 主界面 ====================

  build() {
    Stack() {
      if (this.bgShow && this.bgPath.length > 0) {
        Image(this.bgPath)
          .width('100%')
          .height('100%')
          .objectFit(ImageFit.Cover)
          .opacity(0.35)
      }

      Column() {
        Row() {
          Image($r('app.media.back'))
            .width(22)
            .height(22)
            .objectFit(ImageFit.Contain)
            .onClick(() => {
              router.back();
            })
          Text('我的日程表')
            .fontSize(17)
            .fontWeight(FontWeight.Medium)
            .fontColor('#182431')
            .margin({ left: 12 })
          Blank()
          Text(this.semesterText)
            .fontSize(12)
            .fontColor('#667085')
            .margin({ right: 12 })
          Image($r('app.media.more'))
            .width(22)
            .height(22)
            .objectFit(ImageFit.Contain)
            .margin({ right: 14 })
            .onClick(() => {
              this.showMenu = !this.showMenu;
            })
        }
        .width('100%')
        .height(48)
        .padding({ left: 14, right: 0 })
        .backgroundColor('#ffffff')

        this.weekChips()

        if (this.loading) {
          Column() {
            LoadingProgress()
              .width(36)
              .height(36)
              .color('#3f5f90')
            Text('正在加载课表...')
              .fontSize(13)
              .fontColor('#667085')
              .margin({ top: 10 })
          }
          .width('100%')
          .layoutWeight(1)
          .justifyContent(FlexAlign.Center)
        } else if (this.errorText.length > 0 && this.courses.length === 0 && this.customClasses.length === 0) {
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
                this.loadData(true);
              })
          }
          .width('100%')
          .layoutWeight(1)
          .justifyContent(FlexAlign.Center)
        } else {
          Scroll() {
            Row() {
              Column() {
                Text((this.weekDates(this.week)[0].getMonth() + 1).toString() + '月')
                  .fontSize(14)
                  .fontColor('#182431')
                  .textAlign(TextAlign.Center)
                  .width(LEFT_ROW)
                  .height(MID_ROW_HEIGHT)
                this.leftColumn()
              }
              .width(LEFT_ROW)

              Swiper(this.swiperController) {
                ForEach(range(this.maxWeek), (w: number) => {
                  this.weekSwipePage(w)
                }, (w: number) => w.toString())
              }
              .width(this.gridW - LEFT_ROW)
              .height(MID_ROW_HEIGHT + this.gridH)
              .index(this.week - 1)
              .indicator(false)
              .loop(false)
              .onChange((index: number) => {
                this.week = index + 1;
                this.scrollWeekChips(index + 1);
              })
            }
            .width('100%')
          }
          .width('100%')
          .layoutWeight(1)
          .scrollBar(BarState.Off)
          .edgeEffect(EdgeEffect.None)
        }
      }
      .width('100%')
      .height('100%')

      if (this.showMenu) {
        Stack({ alignContent: Alignment.TopEnd }) {
          Column()
            .width('100%')
            .height('100%')
            .backgroundColor(0x22000000)
            .onClick(() => {
              this.showMenu = false;
            })
          Column() {
            this.menuCard()
          }
          .margin({ top: 50, right: 8 })
        }
        .width('100%')
        .height('100%')
      }
      if (this.showDetail) {
        Stack({ alignContent: Alignment.Center }) {
          Column()
            .width('100%')
            .height('100%')
            .backgroundColor(0x66000000)
            .onClick(() => {
              this.showDetail = false;
            })
          this.courseDetailDialog()
        }
        .width('100%')
        .height('100%')
      }
      if (this.showExamDetail) {
        Stack({ alignContent: Alignment.Center }) {
          Column()
            .width('100%')
            .height('100%')
            .backgroundColor(0x66000000)
            .onClick(() => {
              this.showExamDetail = false;
            })
          this.examDetailDialog()
        }
        .width('100%')
        .height('100%')
      }
      if (this.showAddClass) {
        Stack({ alignContent: Alignment.Center }) {
          Column()
            .width('100%')
            .height('100%')
            .backgroundColor(0x66000000)
            .onClick(() => {
              this.showAddClass = false;
            })
          this.addClassDialog()
        }
        .width('100%')
        .height('100%')
      }
      if (this.showSemesterDialog) {
        Stack({ alignContent: Alignment.Center }) {
          Column()
            .width('100%')
            .height('100%')
            .backgroundColor(0x66000000)
            .onClick(() => {
              this.showSemesterDialog = false;
            })
          this.semesterDialog()
        }
        .width('100%')
        .height('100%')
      }
      if (this.dialogKind.length > 0) {
        Stack({ alignContent: Alignment.Center }) {
          Column()
            .width('100%')
            .height('100%')
            .backgroundColor(0x66000000)
            .onClick(() => {
              this.dialogKind = '';
            })
          if (this.dialogKind === 'A') {
            this.listDialog('查看未安排课程信息',
              this.unscheduled.map((u: UnscheduledCourse) => u.name + (u.teacher.length > 0 ? ' · ' + u.teacher : '')),
              '没有未安排的课程')
          } else if (this.dialogKind === 'B') {
            this.listDialog('查看课程安排调整信息', this.changeItems(), '没有课程调整信息')
          }
        }
        .width('100%')
        .height('100%')
      }
    }
    .width('100%')
    .height('100%')
    .backgroundColor('#fefefe')
  }
}
