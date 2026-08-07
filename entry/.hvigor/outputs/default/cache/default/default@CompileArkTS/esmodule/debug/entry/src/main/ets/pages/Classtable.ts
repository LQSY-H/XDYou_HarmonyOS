if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface Classtable_Params {
    week?: number;
    courses?: ClassItemModel[];
    customClasses?: CustomClassItem[];
    unscheduled?: UnscheduledCourse[];
    changes?: ClassChange[];
    loading?: boolean;
    errorText?: string;
    semesterText?: string;
    showMenu?: boolean;
    showDetail?: boolean;
    detailItem?: ClassItemModel | null;
    showExamDetail?: boolean;
    detailExam?: ExamItemModel | null;
    showAddClass?: boolean;
    addName?: string;
    addTeacher?: string;
    addRoom?: string;
    addDay?: number;
    addStart?: number;
    addEnd?: number;
    dialogKind?: string;
    bgShow?: boolean;
    bgPath?: string;
    showSemesterDialog?: boolean;
    semesterStartYear?: number;
    semesterEndYear?: number;
    semesterTerm?: number;
    semesterYears?: string[];
    semesterTerms?: string[];
    semesterStartYearIndex?: number;
    semesterEndYearIndex?: number;
    semesterTermIndex?: number;
    gridW?: number;
    gridH?: number;
    rowH?: number;
    extraEvents?: ExtraEventItem[];
    maxWeek?: number;
    colorsMap?: Map<string, string>;
    swiperController?: SwiperController;
    weekScroller?: Scroller;
}
import router from "@ohos:router";
import window from "@ohos:window";
import { PreferenceUtil } from "@normalized:N&&&entry/src/main/ets/common/database/PreferenceUtil&";
import { ClassService } from "@normalized:N&&&entry/src/main/ets/services/ClassService&";
import { EhallService, SemesterUtil } from "@normalized:N&&&entry/src/main/ets/services/EhallService&";
import { ExamService } from "@normalized:N&&&entry/src/main/ets/services/ExamService&";
import { ExperimentService } from "@normalized:N&&&entry/src/main/ets/services/ExperimentService&";
import { SYSJ_SECTION_TIMES } from "@normalized:N&&&entry/src/main/ets/services/Models&";
import type { ClassItemModel, UnscheduledCourse, ClassChange, ExamItemModel } from "@normalized:N&&&entry/src/main/ets/services/Models&";
import { ToastUtil } from "@normalized:N&&&entry/src/main/ets/common/utils/ToastUtil&";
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
        }
        else if (max === g) {
            h = (b - r) / d + 2;
        }
        else {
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
        r = c;
        g = x;
    }
    else if (h < 120) {
        r = x;
        g = c;
    }
    else if (h < 180) {
        g = c;
        b = x;
    }
    else if (h < 240) {
        g = x;
        b = c;
    }
    else if (h < 300) {
        r = x;
        b = c;
    }
    else {
        r = c;
        b = x;
    }
    const toHex = (v: number): string => {
        const n: number = Math.round((v + m) * 255);
        const s2: string = n.toString(16);
        return s2.length === 1 ? '0' + s2 : s2;
    };
    return '#' + toHex(r) + toHex(g) + toHex(b);
}
class Classtable extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__week = new ObservedPropertySimplePU(1, this, "week");
        this.__courses = new ObservedPropertyObjectPU([], this, "courses");
        this.__customClasses = new ObservedPropertyObjectPU([], this, "customClasses");
        this.__unscheduled = new ObservedPropertyObjectPU([], this, "unscheduled");
        this.__changes = new ObservedPropertyObjectPU([], this, "changes");
        this.__loading = new ObservedPropertySimplePU(true, this, "loading");
        this.__errorText = new ObservedPropertySimplePU('', this, "errorText");
        this.__semesterText = new ObservedPropertySimplePU('', this, "semesterText");
        this.__showMenu = new ObservedPropertySimplePU(false, this, "showMenu");
        this.__showDetail = new ObservedPropertySimplePU(false, this, "showDetail");
        this.__detailItem = new ObservedPropertyObjectPU(null, this, "detailItem");
        this.__showExamDetail = new ObservedPropertySimplePU(false, this, "showExamDetail");
        this.__detailExam = new ObservedPropertyObjectPU(null, this, "detailExam");
        this.__showAddClass = new ObservedPropertySimplePU(false, this, "showAddClass");
        this.__addName = new ObservedPropertySimplePU('', this, "addName");
        this.__addTeacher = new ObservedPropertySimplePU('', this, "addTeacher");
        this.__addRoom = new ObservedPropertySimplePU('', this, "addRoom");
        this.__addDay = new ObservedPropertySimplePU(1, this, "addDay");
        this.__addStart = new ObservedPropertySimplePU(1, this, "addStart");
        this.__addEnd = new ObservedPropertySimplePU(2, this, "addEnd");
        this.__dialogKind = new ObservedPropertySimplePU('', this, "dialogKind");
        this.__bgShow = new ObservedPropertySimplePU(false, this, "bgShow");
        this.__bgPath = new ObservedPropertySimplePU('', this, "bgPath");
        this.__showSemesterDialog = new ObservedPropertySimplePU(false, this, "showSemesterDialog");
        this.__semesterStartYear = new ObservedPropertySimplePU(2025, this, "semesterStartYear");
        this.__semesterEndYear = new ObservedPropertySimplePU(2026, this, "semesterEndYear");
        this.__semesterTerm = new ObservedPropertySimplePU(1, this, "semesterTerm");
        this.semesterYears = [];
        this.semesterTerms = ['1 秋季学期', '2 春季学期', '3 短学期'];
        this.__semesterStartYearIndex = new ObservedPropertySimplePU(0, this, "semesterStartYearIndex");
        this.__semesterEndYearIndex = new ObservedPropertySimplePU(1, this, "semesterEndYearIndex");
        this.__semesterTermIndex = new ObservedPropertySimplePU(0, this, "semesterTermIndex");
        this.__gridW = new ObservedPropertySimplePU(360, this, "gridW");
        this.__gridH = new ObservedPropertySimplePU(610, this, "gridH");
        this.__rowH = new ObservedPropertySimplePU(46, this, "rowH");
        this.__extraEvents = new ObservedPropertyObjectPU([], this, "extraEvents");
        this.__maxWeek = new ObservedPropertySimplePU(20, this, "maxWeek");
        this.colorsMap = new Map<string, string>();
        this.swiperController = new SwiperController();
        this.weekScroller = new Scroller();
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: Classtable_Params) {
        if (params.week !== undefined) {
            this.week = params.week;
        }
        if (params.courses !== undefined) {
            this.courses = params.courses;
        }
        if (params.customClasses !== undefined) {
            this.customClasses = params.customClasses;
        }
        if (params.unscheduled !== undefined) {
            this.unscheduled = params.unscheduled;
        }
        if (params.changes !== undefined) {
            this.changes = params.changes;
        }
        if (params.loading !== undefined) {
            this.loading = params.loading;
        }
        if (params.errorText !== undefined) {
            this.errorText = params.errorText;
        }
        if (params.semesterText !== undefined) {
            this.semesterText = params.semesterText;
        }
        if (params.showMenu !== undefined) {
            this.showMenu = params.showMenu;
        }
        if (params.showDetail !== undefined) {
            this.showDetail = params.showDetail;
        }
        if (params.detailItem !== undefined) {
            this.detailItem = params.detailItem;
        }
        if (params.showExamDetail !== undefined) {
            this.showExamDetail = params.showExamDetail;
        }
        if (params.detailExam !== undefined) {
            this.detailExam = params.detailExam;
        }
        if (params.showAddClass !== undefined) {
            this.showAddClass = params.showAddClass;
        }
        if (params.addName !== undefined) {
            this.addName = params.addName;
        }
        if (params.addTeacher !== undefined) {
            this.addTeacher = params.addTeacher;
        }
        if (params.addRoom !== undefined) {
            this.addRoom = params.addRoom;
        }
        if (params.addDay !== undefined) {
            this.addDay = params.addDay;
        }
        if (params.addStart !== undefined) {
            this.addStart = params.addStart;
        }
        if (params.addEnd !== undefined) {
            this.addEnd = params.addEnd;
        }
        if (params.dialogKind !== undefined) {
            this.dialogKind = params.dialogKind;
        }
        if (params.bgShow !== undefined) {
            this.bgShow = params.bgShow;
        }
        if (params.bgPath !== undefined) {
            this.bgPath = params.bgPath;
        }
        if (params.showSemesterDialog !== undefined) {
            this.showSemesterDialog = params.showSemesterDialog;
        }
        if (params.semesterStartYear !== undefined) {
            this.semesterStartYear = params.semesterStartYear;
        }
        if (params.semesterEndYear !== undefined) {
            this.semesterEndYear = params.semesterEndYear;
        }
        if (params.semesterTerm !== undefined) {
            this.semesterTerm = params.semesterTerm;
        }
        if (params.semesterYears !== undefined) {
            this.semesterYears = params.semesterYears;
        }
        if (params.semesterTerms !== undefined) {
            this.semesterTerms = params.semesterTerms;
        }
        if (params.semesterStartYearIndex !== undefined) {
            this.semesterStartYearIndex = params.semesterStartYearIndex;
        }
        if (params.semesterEndYearIndex !== undefined) {
            this.semesterEndYearIndex = params.semesterEndYearIndex;
        }
        if (params.semesterTermIndex !== undefined) {
            this.semesterTermIndex = params.semesterTermIndex;
        }
        if (params.gridW !== undefined) {
            this.gridW = params.gridW;
        }
        if (params.gridH !== undefined) {
            this.gridH = params.gridH;
        }
        if (params.rowH !== undefined) {
            this.rowH = params.rowH;
        }
        if (params.extraEvents !== undefined) {
            this.extraEvents = params.extraEvents;
        }
        if (params.maxWeek !== undefined) {
            this.maxWeek = params.maxWeek;
        }
        if (params.colorsMap !== undefined) {
            this.colorsMap = params.colorsMap;
        }
        if (params.swiperController !== undefined) {
            this.swiperController = params.swiperController;
        }
        if (params.weekScroller !== undefined) {
            this.weekScroller = params.weekScroller;
        }
    }
    updateStateVars(params: Classtable_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__week.purgeDependencyOnElmtId(rmElmtId);
        this.__courses.purgeDependencyOnElmtId(rmElmtId);
        this.__customClasses.purgeDependencyOnElmtId(rmElmtId);
        this.__unscheduled.purgeDependencyOnElmtId(rmElmtId);
        this.__changes.purgeDependencyOnElmtId(rmElmtId);
        this.__loading.purgeDependencyOnElmtId(rmElmtId);
        this.__errorText.purgeDependencyOnElmtId(rmElmtId);
        this.__semesterText.purgeDependencyOnElmtId(rmElmtId);
        this.__showMenu.purgeDependencyOnElmtId(rmElmtId);
        this.__showDetail.purgeDependencyOnElmtId(rmElmtId);
        this.__detailItem.purgeDependencyOnElmtId(rmElmtId);
        this.__showExamDetail.purgeDependencyOnElmtId(rmElmtId);
        this.__detailExam.purgeDependencyOnElmtId(rmElmtId);
        this.__showAddClass.purgeDependencyOnElmtId(rmElmtId);
        this.__addName.purgeDependencyOnElmtId(rmElmtId);
        this.__addTeacher.purgeDependencyOnElmtId(rmElmtId);
        this.__addRoom.purgeDependencyOnElmtId(rmElmtId);
        this.__addDay.purgeDependencyOnElmtId(rmElmtId);
        this.__addStart.purgeDependencyOnElmtId(rmElmtId);
        this.__addEnd.purgeDependencyOnElmtId(rmElmtId);
        this.__dialogKind.purgeDependencyOnElmtId(rmElmtId);
        this.__bgShow.purgeDependencyOnElmtId(rmElmtId);
        this.__bgPath.purgeDependencyOnElmtId(rmElmtId);
        this.__showSemesterDialog.purgeDependencyOnElmtId(rmElmtId);
        this.__semesterStartYear.purgeDependencyOnElmtId(rmElmtId);
        this.__semesterEndYear.purgeDependencyOnElmtId(rmElmtId);
        this.__semesterTerm.purgeDependencyOnElmtId(rmElmtId);
        this.__semesterStartYearIndex.purgeDependencyOnElmtId(rmElmtId);
        this.__semesterEndYearIndex.purgeDependencyOnElmtId(rmElmtId);
        this.__semesterTermIndex.purgeDependencyOnElmtId(rmElmtId);
        this.__gridW.purgeDependencyOnElmtId(rmElmtId);
        this.__gridH.purgeDependencyOnElmtId(rmElmtId);
        this.__rowH.purgeDependencyOnElmtId(rmElmtId);
        this.__extraEvents.purgeDependencyOnElmtId(rmElmtId);
        this.__maxWeek.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__week.aboutToBeDeleted();
        this.__courses.aboutToBeDeleted();
        this.__customClasses.aboutToBeDeleted();
        this.__unscheduled.aboutToBeDeleted();
        this.__changes.aboutToBeDeleted();
        this.__loading.aboutToBeDeleted();
        this.__errorText.aboutToBeDeleted();
        this.__semesterText.aboutToBeDeleted();
        this.__showMenu.aboutToBeDeleted();
        this.__showDetail.aboutToBeDeleted();
        this.__detailItem.aboutToBeDeleted();
        this.__showExamDetail.aboutToBeDeleted();
        this.__detailExam.aboutToBeDeleted();
        this.__showAddClass.aboutToBeDeleted();
        this.__addName.aboutToBeDeleted();
        this.__addTeacher.aboutToBeDeleted();
        this.__addRoom.aboutToBeDeleted();
        this.__addDay.aboutToBeDeleted();
        this.__addStart.aboutToBeDeleted();
        this.__addEnd.aboutToBeDeleted();
        this.__dialogKind.aboutToBeDeleted();
        this.__bgShow.aboutToBeDeleted();
        this.__bgPath.aboutToBeDeleted();
        this.__showSemesterDialog.aboutToBeDeleted();
        this.__semesterStartYear.aboutToBeDeleted();
        this.__semesterEndYear.aboutToBeDeleted();
        this.__semesterTerm.aboutToBeDeleted();
        this.__semesterStartYearIndex.aboutToBeDeleted();
        this.__semesterEndYearIndex.aboutToBeDeleted();
        this.__semesterTermIndex.aboutToBeDeleted();
        this.__gridW.aboutToBeDeleted();
        this.__gridH.aboutToBeDeleted();
        this.__rowH.aboutToBeDeleted();
        this.__extraEvents.aboutToBeDeleted();
        this.__maxWeek.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __week: ObservedPropertySimplePU<number>;
    get week() {
        return this.__week.get();
    }
    set week(newValue: number) {
        this.__week.set(newValue);
    }
    private __courses: ObservedPropertyObjectPU<ClassItemModel[]>;
    get courses() {
        return this.__courses.get();
    }
    set courses(newValue: ClassItemModel[]) {
        this.__courses.set(newValue);
    }
    private __customClasses: ObservedPropertyObjectPU<CustomClassItem[]>;
    get customClasses() {
        return this.__customClasses.get();
    }
    set customClasses(newValue: CustomClassItem[]) {
        this.__customClasses.set(newValue);
    }
    private __unscheduled: ObservedPropertyObjectPU<UnscheduledCourse[]>;
    get unscheduled() {
        return this.__unscheduled.get();
    }
    set unscheduled(newValue: UnscheduledCourse[]) {
        this.__unscheduled.set(newValue);
    }
    private __changes: ObservedPropertyObjectPU<ClassChange[]>;
    get changes() {
        return this.__changes.get();
    }
    set changes(newValue: ClassChange[]) {
        this.__changes.set(newValue);
    }
    private __loading: ObservedPropertySimplePU<boolean>;
    get loading() {
        return this.__loading.get();
    }
    set loading(newValue: boolean) {
        this.__loading.set(newValue);
    }
    private __errorText: ObservedPropertySimplePU<string>;
    get errorText() {
        return this.__errorText.get();
    }
    set errorText(newValue: string) {
        this.__errorText.set(newValue);
    }
    private __semesterText: ObservedPropertySimplePU<string>;
    get semesterText() {
        return this.__semesterText.get();
    }
    set semesterText(newValue: string) {
        this.__semesterText.set(newValue);
    }
    private __showMenu: ObservedPropertySimplePU<boolean>;
    get showMenu() {
        return this.__showMenu.get();
    }
    set showMenu(newValue: boolean) {
        this.__showMenu.set(newValue);
    }
    private __showDetail: ObservedPropertySimplePU<boolean>;
    get showDetail() {
        return this.__showDetail.get();
    }
    set showDetail(newValue: boolean) {
        this.__showDetail.set(newValue);
    }
    private __detailItem: ObservedPropertyObjectPU<ClassItemModel | null>;
    get detailItem() {
        return this.__detailItem.get();
    }
    set detailItem(newValue: ClassItemModel | null) {
        this.__detailItem.set(newValue);
    }
    private __showExamDetail: ObservedPropertySimplePU<boolean>;
    get showExamDetail() {
        return this.__showExamDetail.get();
    }
    set showExamDetail(newValue: boolean) {
        this.__showExamDetail.set(newValue);
    }
    private __detailExam: ObservedPropertyObjectPU<ExamItemModel | null>;
    get detailExam() {
        return this.__detailExam.get();
    }
    set detailExam(newValue: ExamItemModel | null) {
        this.__detailExam.set(newValue);
    }
    private __showAddClass: ObservedPropertySimplePU<boolean>;
    get showAddClass() {
        return this.__showAddClass.get();
    }
    set showAddClass(newValue: boolean) {
        this.__showAddClass.set(newValue);
    }
    private __addName: ObservedPropertySimplePU<string>;
    get addName() {
        return this.__addName.get();
    }
    set addName(newValue: string) {
        this.__addName.set(newValue);
    }
    private __addTeacher: ObservedPropertySimplePU<string>;
    get addTeacher() {
        return this.__addTeacher.get();
    }
    set addTeacher(newValue: string) {
        this.__addTeacher.set(newValue);
    }
    private __addRoom: ObservedPropertySimplePU<string>;
    get addRoom() {
        return this.__addRoom.get();
    }
    set addRoom(newValue: string) {
        this.__addRoom.set(newValue);
    }
    private __addDay: ObservedPropertySimplePU<number>;
    get addDay() {
        return this.__addDay.get();
    }
    set addDay(newValue: number) {
        this.__addDay.set(newValue);
    }
    private __addStart: ObservedPropertySimplePU<number>;
    get addStart() {
        return this.__addStart.get();
    }
    set addStart(newValue: number) {
        this.__addStart.set(newValue);
    }
    private __addEnd: ObservedPropertySimplePU<number>;
    get addEnd() {
        return this.__addEnd.get();
    }
    set addEnd(newValue: number) {
        this.__addEnd.set(newValue);
    }
    private __dialogKind: ObservedPropertySimplePU<string>;
    get dialogKind() {
        return this.__dialogKind.get();
    }
    set dialogKind(newValue: string) {
        this.__dialogKind.set(newValue);
    }
    private __bgShow: ObservedPropertySimplePU<boolean>;
    get bgShow() {
        return this.__bgShow.get();
    }
    set bgShow(newValue: boolean) {
        this.__bgShow.set(newValue);
    }
    private __bgPath: ObservedPropertySimplePU<string>;
    get bgPath() {
        return this.__bgPath.get();
    }
    set bgPath(newValue: string) {
        this.__bgPath.set(newValue);
    }
    private __showSemesterDialog: ObservedPropertySimplePU<boolean>;
    get showSemesterDialog() {
        return this.__showSemesterDialog.get();
    }
    set showSemesterDialog(newValue: boolean) {
        this.__showSemesterDialog.set(newValue);
    }
    // 学期选择滚轮：起始学年 / 结束学年（强制联动）/ 学期
    private __semesterStartYear: ObservedPropertySimplePU<number>;
    get semesterStartYear() {
        return this.__semesterStartYear.get();
    }
    set semesterStartYear(newValue: number) {
        this.__semesterStartYear.set(newValue);
    }
    private __semesterEndYear: ObservedPropertySimplePU<number>;
    get semesterEndYear() {
        return this.__semesterEndYear.get();
    }
    set semesterEndYear(newValue: number) {
        this.__semesterEndYear.set(newValue);
    }
    private __semesterTerm: ObservedPropertySimplePU<number>;
    get semesterTerm() {
        return this.__semesterTerm.get();
    }
    set semesterTerm(newValue: number) {
        this.__semesterTerm.set(newValue);
    }
    private semesterYears: string[];
    private semesterTerms: string[];
    private __semesterStartYearIndex: ObservedPropertySimplePU<number>;
    get semesterStartYearIndex() {
        return this.__semesterStartYearIndex.get();
    }
    set semesterStartYearIndex(newValue: number) {
        this.__semesterStartYearIndex.set(newValue);
    }
    private __semesterEndYearIndex: ObservedPropertySimplePU<number>;
    get semesterEndYearIndex() {
        return this.__semesterEndYearIndex.get();
    }
    set semesterEndYearIndex(newValue: number) {
        this.__semesterEndYearIndex.set(newValue);
    }
    private __semesterTermIndex: ObservedPropertySimplePU<number>;
    get semesterTermIndex() {
        return this.__semesterTermIndex.get();
    }
    set semesterTermIndex(newValue: number) {
        this.__semesterTermIndex.set(newValue);
    }
    private __gridW: ObservedPropertySimplePU<number>;
    get gridW() {
        return this.__gridW.get();
    }
    set gridW(newValue: number) {
        this.__gridW.set(newValue);
    }
    private __gridH: ObservedPropertySimplePU<number>;
    get gridH() {
        return this.__gridH.get();
    }
    set gridH(newValue: number) {
        this.__gridH.set(newValue);
    }
    private __rowH: ObservedPropertySimplePU<number>;
    get rowH() {
        return this.__rowH.get();
    }
    set rowH(newValue: number) {
        this.__rowH.set(newValue);
    }
    private __extraEvents: ObservedPropertyObjectPU<ExtraEventItem[]>;
    get extraEvents() {
        return this.__extraEvents.get();
    }
    set extraEvents(newValue: ExtraEventItem[]) {
        this.__extraEvents.set(newValue);
    }
    private __maxWeek: ObservedPropertySimplePU<number>;
    get maxWeek() {
        return this.__maxWeek.get();
    }
    set maxWeek(newValue: number) {
        this.__maxWeek.set(newValue);
    }
    private colorsMap: Map<string, string>;
    private swiperController: SwiperController;
    private weekScroller: Scroller;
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
                }
                catch (e) {
                }
                const avail: number = vpH - statusH - 48 - WEEK_BAR_H - MID_ROW_HEIGHT - 8;
                // 总行数 = 11 节 + 午休/晚休两段空隙
                const totalRows: number = SECTION_ROWS + 2 * BREAK_RATIO;
                this.rowH = Math.max(26, avail / totalRows);
                this.gridH = this.rowH * totalRows;
                this.gridW = vpW;
            }).catch(() => {
            });
        }
        catch (e) {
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
            }
            catch (e) {
                this.unscheduled = [];
            }
            try {
                const ch: string = await ClassService.getInstance().getClassChangesEhall(semCode);
                this.changes = ClassService.parseClassChanges(ch, semCode);
            }
            catch (e) {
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
        }
        else {
            try {
                semCode = await EhallService.getInstance().syncSemesterInfo();
            }
            catch (e) {
                semCode = SemesterUtil.getCurrentSemesterCode();
            }
        }
        // 确保当前学期的开学日/总周数已同步（周次与日期以此为准）
        try {
            await SemesterUtil.ensureCalendar(semCode);
        }
        catch (e) {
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
                }
                catch (e) {
                }
                if (body.length > 0) {
                    await this.applyClassData(body, semCode);
                    hasCached = true;
                }
            }
        }
        catch (e) {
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
        }
        catch (e) {
            // 已有缓存则保留缓存展示，静默模式不打扰
            if (!hasCached) {
                this.errorText = '加载失败，请检查网络或登录状态';
            }
        }
        finally {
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
        }
        catch (e) {
        }
        // 考试先显示，物理实验后台完成后再追加
        this.extraEvents = list;
        // 2) 物理实验：优先读登录预加载写入的缓存（周次/星期/节次），没有再后台补拉一次
        let physics: ExtraEventItem[] = this.physicsFromCache();
        if (physics.length === 0 && !physicsPreloadTried) {
            physicsPreloadTried = true;
            try {
                await ExperimentService.getInstance().preloadDirect();
            }
            catch (e) {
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
        const m: RegExpExecArray | null = /^(\d{4})-(\d{1,2})-(\d{1,2})\s+(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})/.exec(e.kssjms);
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
        }
        catch (e) {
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
        }
        catch (e) {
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
        if (slot === 1)
            return [1, 2];
        if (slot === 2)
            return [3, 4];
        if (slot === 3)
            return [5, 6];
        if (slot === 4)
            return [7, 8];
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
        }
        catch (e) {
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
        }
        catch (e) {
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
        }
        catch (e) {
        }
    }
    // ==================== 顶部周条 ====================
    weekChips(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Scroll.create(this.weekScroller);
            Scroll.scrollable(ScrollDirection.Horizontal);
            Scroll.scrollBar(BarState.Off);
            Scroll.width('100%');
            Scroll.height(WEEK_BAR_H);
        }, Scroll);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.padding({ left: 12, right: 12, top: 4, bottom: 4 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            ForEach.create();
            const forEachItemGenFunction = _item => {
                const w = _item;
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Column.create();
                    Column.width(68);
                    Column.padding({ left: 6, right: 6, top: 5, bottom: 5 });
                    Column.backgroundColor(this.week === w ? '#E8EFFB' : '#00000000');
                    Column.borderRadius(8);
                    Column.margin({ right: 2 });
                    Column.onClick(() => {
                        this.switchWeek(w);
                    });
                }, Column);
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Text.create('第 ' + w.toString() + ' 周');
                    Text.fontSize(12);
                    Text.fontColor(this.week === w ? '#3f5f90' : '#182431');
                    Text.fontWeight(this.week === w ? FontWeight.Bold : FontWeight.Normal);
                }, Text);
                Text.pop();
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    // 5x5 圆点：周一~周五 × 5 个时间段
                    Grid.create();
                    // 5x5 圆点：周一~周五 × 5 个时间段
                    Grid.columnsTemplate('repeat(5, 1fr)');
                    // 5x5 圆点：周一~周五 × 5 个时间段
                    Grid.rowsTemplate('repeat(5, 1fr)');
                    // 5x5 圆点：周一~周五 × 5 个时间段
                    Grid.columnsGap(2);
                    // 5x5 圆点：周一~周五 × 5 个时间段
                    Grid.rowsGap(2);
                    // 5x5 圆点：周一~周五 × 5 个时间段
                    Grid.width(52);
                    // 5x5 圆点：周一~周五 × 5 个时间段
                    Grid.height(52);
                    // 5x5 圆点：周一~周五 × 5 个时间段
                    Grid.margin({ top: 3 });
                }, Grid);
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    ForEach.create();
                    const forEachItemGenFunction = _item => {
                        const i = _item;
                        {
                            const itemCreation2 = (elmtId, isInitialRender) => {
                                GridItem.create(() => { }, false);
                            };
                            const observedDeepRender = () => {
                                this.observeComponentCreation2(itemCreation2, GridItem);
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    If.create();
                                    if (this.weekSlotOccupied(w, this.dotDay(i), this.slotRangeOf(this.dotTime(i))[0], this.slotRangeOf(this.dotTime(i))[1])) {
                                        this.ifElseBranchUpdateFunction(0, () => {
                                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                                Circle.create();
                                                Circle.width(6);
                                                Circle.height(6);
                                                Circle.fill('#3f5f90');
                                            }, Circle);
                                        });
                                    }
                                    else {
                                        this.ifElseBranchUpdateFunction(1, () => {
                                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                                // 无课：浅蓝色实心圆点
                                                Circle.create();
                                                // 无课：浅蓝色实心圆点
                                                Circle.width(6);
                                                // 无课：浅蓝色实心圆点
                                                Circle.height(6);
                                                // 无课：浅蓝色实心圆点
                                                Circle.fill('#3f5f90');
                                                // 无课：浅蓝色实心圆点
                                                Circle.opacity(0.2);
                                            }, Circle);
                                        });
                                    }
                                }, If);
                                If.pop();
                                GridItem.pop();
                            };
                            observedDeepRender();
                        }
                    };
                    this.forEachUpdateFunction(elmtId, range(25), forEachItemGenFunction, (i: number) => 'dot' + w.toString() + '_' + i.toString(), false, false);
                }, ForEach);
                ForEach.pop();
                // 5x5 圆点：周一~周五 × 5 个时间段
                Grid.pop();
                Column.pop();
            };
            this.forEachUpdateFunction(elmtId, range(this.maxWeek), forEachItemGenFunction, (w: number) => w.toString(), false, false);
        }, ForEach);
        ForEach.pop();
        Row.pop();
        Scroll.pop();
    }
    // ==================== 日期行 ====================
    dateDaysRow(week: number, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.width(this.gridW - LEFT_ROW);
            Row.height(MID_ROW_HEIGHT);
            Row.padding({ top: 5, bottom: 5 });
            Row.backgroundColor('#ffffff');
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            ForEach.create();
            const forEachItemGenFunction = _item => {
                const d = _item;
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Column.create();
                    Column.width(this.blockWidth());
                    Column.justifyContent(FlexAlign.Center);
                }, Column);
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Text.create('周' + (d.getDay() === 0 ? '日' : '一二三四五六'.charAt(d.getDay() - 1)));
                    Text.fontSize(13);
                    Text.fontColor('#182431');
                }, Text);
                Text.pop();
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Text.create(d.getDate().toString());
                    Text.fontSize(12);
                    Text.fontWeight(this.isToday(d) ? FontWeight.Bold : FontWeight.Normal);
                    Text.fontColor(this.isToday(d) ? '#ffffff' : '#182431');
                    Text.width(26);
                    Text.height(20);
                    Text.textAlign(TextAlign.Center);
                    Text.backgroundColor(this.isToday(d) ? '#3f5f90' : '#00000000');
                    Text.borderRadius(8);
                    Text.margin({ top: 2 });
                }, Text);
                Text.pop();
                Column.pop();
            };
            this.forEachUpdateFunction(elmtId, this.weekDates(week), forEachItemGenFunction, (d: Date) => d.toDateString(), false, false);
        }, ForEach);
        ForEach.pop();
        Row.pop();
    }
    // ==================== 左列节次 ====================
    leftColumn(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.width(LEFT_ROW);
            Column.height(this.gridH);
            Column.backgroundColor('#EEF1F6');
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 上午 1-4 节
            ForEach.create();
            const forEachItemGenFunction = _item => {
                const sec = _item;
                this.sectionLabel.bind(this)(sec);
            };
            this.forEachUpdateFunction(elmtId, range(4), forEachItemGenFunction, (sec: number) => 'a' + sec.toString(), false, false);
        }, ForEach);
        // 上午 1-4 节
        ForEach.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 午休空隙
            Text.create('午休');
            // 午休空隙
            Text.fontSize(8);
            // 午休空隙
            Text.fontColor('#99A2AF');
            // 午休空隙
            Text.width(LEFT_ROW);
            // 午休空隙
            Text.height(this.rowH * BREAK_RATIO);
            // 午休空隙
            Text.textAlign(TextAlign.Center);
        }, Text);
        // 午休空隙
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 下午 5-8 节
            ForEach.create();
            const forEachItemGenFunction = _item => {
                const sec = _item;
                this.sectionLabel.bind(this)(sec + 4);
            };
            this.forEachUpdateFunction(elmtId, range(4), forEachItemGenFunction, (sec: number) => 'b' + sec.toString(), false, false);
        }, ForEach);
        // 下午 5-8 节
        ForEach.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 晚休空隙
            Text.create('晚休');
            // 晚休空隙
            Text.fontSize(8);
            // 晚休空隙
            Text.fontColor('#99A2AF');
            // 晚休空隙
            Text.width(LEFT_ROW);
            // 晚休空隙
            Text.height(this.rowH * BREAK_RATIO);
            // 晚休空隙
            Text.textAlign(TextAlign.Center);
        }, Text);
        // 晚休空隙
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 晚间 9-11 节
            ForEach.create();
            const forEachItemGenFunction = _item => {
                const sec = _item;
                this.sectionLabel.bind(this)(sec + 8);
            };
            this.forEachUpdateFunction(elmtId, range(3), forEachItemGenFunction, (sec: number) => 'c' + sec.toString(), false, false);
        }, ForEach);
        // 晚间 9-11 节
        ForEach.pop();
        Column.pop();
    }
    sectionLabel(sec: number, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.width(LEFT_ROW);
            Column.height(this.rowH);
            Column.justifyContent(FlexAlign.Center);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(sec.toString());
            Text.fontSize(13);
            Text.fontColor('#182431');
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.sectionStartTime(sec));
            Text.fontSize(8);
            Text.fontColor('#667085');
            Text.margin({ top: 1 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.sectionEndTime(sec));
            Text.fontSize(8);
            Text.fontColor('#667085');
        }, Text);
        Text.pop();
        Column.pop();
    }
    // ==================== 课程卡 ====================
    courseCard(course: ClassItemModel, day: number, week: number, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Stack.create();
            Stack.width(this.blockWidth() - 2);
            Stack.height((this.courseStop(course) - this.courseStart(course) + 1) * this.rowH - 2);
            Stack.position({
                x: this.blockWidth() * (day - 1) + 1,
                y: this.sectionTopRow(this.courseStart(course)) * this.rowH + 1
            });
            Stack.clip(true);
            Stack.onClick(() => {
                this.openDetail(course);
            });
        }, Stack);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 浅色实底 + 同色系略深描边 + 大圆角
            Column.create();
            // 浅色实底 + 同色系略深描边 + 大圆角
            Column.width('100%');
            // 浅色实底 + 同色系略深描边 + 大圆角
            Column.height('100%');
            // 浅色实底 + 同色系略深描边 + 大圆角
            Column.backgroundColor(this.cardInner(this.colorOf(course.kch)));
            // 浅色实底 + 同色系略深描边 + 大圆角
            Column.borderRadius(8);
            // 浅色实底 + 同色系略深描边 + 大圆角
            Column.border({ width: 2, color: this.cardBorder(this.colorOf(course.kch)) });
        }, Column);
        // 浅色实底 + 同色系略深描边 + 大圆角
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 文字：顶部左对齐，课程名 → 教室
            Column.create();
            // 文字：顶部左对齐，课程名 → 教室
            Column.width('100%');
            // 文字：顶部左对齐，课程名 → 教室
            Column.padding({ left: 4, right: 4, top: 4 });
            // 文字：顶部左对齐，课程名 → 教室
            Column.alignItems(HorizontalAlign.Start);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(course.kcm);
            Text.fontSize(12);
            Text.fontColor('#1F1F1F');
            Text.fontWeight(FontWeight.Medium);
            Text.maxLines(3);
            Text.textOverflow({ overflow: TextOverflow.Ellipsis });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('@' + (course.jasmc.length > 0 ? course.jasmc : '未知教室'));
            Text.fontSize(10);
            Text.fontColor('#333333');
            Text.maxLines(1);
            Text.textOverflow({ overflow: TextOverflow.Ellipsis });
            Text.margin({ top: 2 });
        }, Text);
        Text.pop();
        // 文字：顶部左对齐，课程名 → 教室
        Column.pop();
        Stack.pop();
    }
    customCard(item: CustomClassItem, day: number, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Stack.create();
            Stack.width(this.blockWidth() - 2);
            Stack.height((this.customStop(item) - this.customStart(item) + 1) * this.rowH - 2);
            Stack.position({
                x: this.blockWidth() * (day - 1) + 1,
                y: this.sectionTopRow(this.customStart(item)) * this.rowH + 1
            });
            Stack.clip(true);
        }, Stack);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 与课程卡同款：浅色实底 + 描边 + 大圆角
            Column.create();
            // 与课程卡同款：浅色实底 + 描边 + 大圆角
            Column.width('100%');
            // 与课程卡同款：浅色实底 + 描边 + 大圆角
            Column.height('100%');
            // 与课程卡同款：浅色实底 + 描边 + 大圆角
            Column.backgroundColor(this.cardInner(CUSTOM_COLOR));
            // 与课程卡同款：浅色实底 + 描边 + 大圆角
            Column.borderRadius(8);
            // 与课程卡同款：浅色实底 + 描边 + 大圆角
            Column.border({ width: 2, color: this.cardBorder(CUSTOM_COLOR) });
        }, Column);
        // 与课程卡同款：浅色实底 + 描边 + 大圆角
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.width('100%');
            Column.padding({ left: 4, right: 4, top: 4 });
            Column.alignItems(HorizontalAlign.Start);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(item.name);
            Text.fontSize(11);
            Text.fontColor('#1F1F1F');
            Text.fontWeight(FontWeight.Medium);
            Text.maxLines(3);
            Text.textOverflow({ overflow: TextOverflow.Ellipsis });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('@自定义');
            Text.fontSize(10);
            Text.fontColor('#333333');
            Text.margin({ top: 2 });
        }, Text);
        Text.pop();
        Column.pop();
        Stack.pop();
    }
    // 考试 / 物理实验卡片：与普通课程同款样式，只占对应时间段
    extraCard(ev: ExtraEventItem, day: number, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Stack.create();
            Stack.width(this.blockWidth() - 2);
            Stack.height((ev.endRow - ev.startRow) * this.rowH - 2);
            Stack.position({
                x: this.blockWidth() * (day - 1) + 1,
                y: ev.startRow * this.rowH + 1
            });
            Stack.clip(true);
            Stack.onClick(() => {
                if (ev.sourceExam !== null && ev.sourceExam !== undefined) {
                    this.openExamDetail(ev.sourceExam);
                }
            });
        }, Stack);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.width('100%');
            Column.height('100%');
            Column.backgroundColor(this.cardInner(this.colorOf(ev.colorKey)));
            Column.borderRadius(8);
            Column.border({ width: 2, color: this.cardBorder(this.colorOf(ev.colorKey)) });
        }, Column);
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.width('100%');
            Column.padding({ left: 4, right: 4, top: 4 });
            Column.alignItems(HorizontalAlign.Start);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(ev.name);
            Text.fontSize(12);
            Text.fontColor('#1F1F1F');
            Text.fontWeight(FontWeight.Medium);
            Text.maxLines(3);
            Text.textOverflow({ overflow: TextOverflow.Ellipsis });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('@' + (ev.place.length > 0 ? ev.place : '未知教室'));
            Text.fontSize(10);
            Text.fontColor('#333333');
            Text.maxLines(1);
            Text.textOverflow({ overflow: TextOverflow.Ellipsis });
            Text.margin({ top: 2 });
        }, Text);
        Text.pop();
        Column.pop();
        Stack.pop();
    }
    // ==================== 网格主体 ====================
    gridContent(week: number, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Stack.create();
            Stack.width(this.gridW - LEFT_ROW);
            Stack.height(this.gridH);
            Stack.backgroundColor('#ffffff');
        }, Stack);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            ForEach.create();
            const forEachItemGenFunction = _item => {
                const day = _item;
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    If.create();
                    if (this.isToday(this.dateAt(week, day))) {
                        this.ifElseBranchUpdateFunction(0, () => {
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Column.create();
                                Column.width(this.blockWidth());
                                Column.height(this.gridH);
                                Column.backgroundColor('#3f5f90');
                                Column.opacity(0.06);
                                Column.position({ x: this.blockWidth() * (day - 1), y: 0 });
                            }, Column);
                            Column.pop();
                        });
                    }
                    else {
                        this.ifElseBranchUpdateFunction(1, () => {
                        });
                    }
                }, If);
                If.pop();
            };
            this.forEachUpdateFunction(elmtId, range(7), forEachItemGenFunction, (day: number) => 'hl' + day.toString(), false, false);
        }, ForEach);
        ForEach.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 课程
            ForEach.create();
            const forEachItemGenFunction = _item => {
                const day = _item;
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    ForEach.create();
                    const forEachItemGenFunction = _item => {
                        const course = _item;
                        this.courseCard.bind(this)(course, day, week);
                    };
                    this.forEachUpdateFunction(elmtId, this.dayCourses(day, week), forEachItemGenFunction, (course: ClassItemModel) => course.kxh + '_' + course.ksjc + '_' + day.toString(), false, false);
                }, ForEach);
                ForEach.pop();
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    // 考试 / 物理实验映射
                    ForEach.create();
                    const forEachItemGenFunction = _item => {
                        const ev = _item;
                        this.extraCard.bind(this)(ev, day);
                    };
                    this.forEachUpdateFunction(elmtId, this.extraEventsFor(day, week), forEachItemGenFunction, (ev: ExtraEventItem) => ev.colorKey + '_' + ev.week.toString() + '_' + ev.day.toString() + '_' + ev.startRow.toString(), false, false);
                }, ForEach);
                // 考试 / 物理实验映射
                ForEach.pop();
            };
            this.forEachUpdateFunction(elmtId, range(7), forEachItemGenFunction, (day: number) => 'd' + day.toString(), false, false);
        }, ForEach);
        // 课程
        ForEach.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 自定义课程
            ForEach.create();
            const forEachItemGenFunction = _item => {
                const day = _item;
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    ForEach.create();
                    const forEachItemGenFunction = _item => {
                        const item = _item;
                        this.customCard.bind(this)(item, day);
                    };
                    this.forEachUpdateFunction(elmtId, this.customForDay(day), forEachItemGenFunction, (item: CustomClassItem) => 'c_' + item.name + item.day.toString() + item.start.toString(), false, false);
                }, ForEach);
                ForEach.pop();
            };
            this.forEachUpdateFunction(elmtId, range(7), forEachItemGenFunction, (day: number) => 'cd' + day.toString(), false, false);
        }, ForEach);
        // 自定义课程
        ForEach.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            // 当前时间指示线（今天且课表时间范围内）
            if (this.currentTimeRow() > 0 && this.currentTimeRow() < SECTION_ROWS + 2 * BREAK_RATIO) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.width('100%');
                        Column.height(0);
                        Column.position({ x: 0, y: this.currentTimeRow() * this.rowH });
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(this.nowClock());
                        Text.fontSize(7);
                        Text.fontColor('#ffffff');
                        Text.padding({ left: 3, right: 3, top: 1, bottom: 1 });
                        Text.backgroundColor('#3f5f90');
                        Text.borderRadius(4);
                        Text.position({ x: this.blockWidth() * (this.todayIndex() - 1), y: -8 });
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create();
                        Row.width(this.gridW - LEFT_ROW);
                        Row.height(1);
                        Row.backgroundColor('#3f5f90');
                        Row.opacity(0.9);
                    }, Row);
                    Row.pop();
                    Column.pop();
                });
            }
            // 空态
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            // 空态
            if (!this.weekHasEvents(week)) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.width(this.gridW - LEFT_ROW);
                        Column.position({ x: 0, y: 0 });
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('本周没有课程');
                        Text.fontSize(14);
                        Text.fontColor('#667085');
                        Text.margin({ top: this.rowH * 8 });
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Button.createWithLabel('添加课程信息');
                        Button.fontSize(13);
                        Button.height(36);
                        Button.backgroundColor('#3f5f90');
                        Button.fontColor('#ffffff');
                        Button.margin({ top: 12 });
                        Button.onClick(() => {
                            this.showAddClass = true;
                        });
                    }, Button);
                    Button.pop();
                    Column.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
        Stack.pop();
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
    weekSwipePage(week: number, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.width(this.gridW - LEFT_ROW);
            Column.height(MID_ROW_HEIGHT + this.gridH);
        }, Column);
        this.dateDaysRow.bind(this)(week);
        this.gridContent.bind(this)(week);
        Column.pop();
    }
    // ==================== 菜单 ====================
    menuCard(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.width(210);
            Column.backgroundColor('#ffffff');
            Column.borderRadius(10);
            Column.shadow({ radius: 8, color: '#33000000', offsetY: 3 });
            Column.clip(true);
        }, Column);
        this.menuItem.bind(this)('查看未安排课程信息', 'A');
        this.menuItem.bind(this)('查看课程安排调整信息', 'B');
        this.menuItem.bind(this)('添加课程信息', 'C');
        this.menuItem.bind(this)('切换课程表学期', 'S');
        this.menuItem.bind(this)('刷新日程表', 'I');
        Column.pop();
    }
    menuItem(label: string, action: string, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(label);
            Text.fontSize(14);
            Text.fontColor('#182431');
            Text.width('100%');
            Text.padding({ left: 16, right: 16, top: 12, bottom: 12 });
            Text.onClick(() => {
                this.showMenu = false;
                this.menuAction(action);
            });
        }, Text);
        Text.pop();
    }
    private menuAction(action: string): void {
        if (action === 'A') {
            this.dialogKind = 'A';
        }
        else if (action === 'B') {
            this.dialogKind = 'B';
        }
        else if (action === 'C') {
            this.showAddClass = true;
        }
        else if (action === 'S') {
            this.openSemesterDialog();
        }
        else if (action === 'I') {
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
    listDialog(title: string, items: string[], emptyText: string, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.width('86%');
            Column.padding(18);
            Column.backgroundColor('#ffffff');
            Column.borderRadius(16);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.width('100%');
            Row.margin({ bottom: 10 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(title);
            Text.fontSize(16);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor('#182431');
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Blank.create();
        }, Blank);
        Blank.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('✕');
            Text.fontSize(18);
            Text.fontColor('#999999');
            Text.onClick(() => {
                this.dialogKind = '';
            });
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (items.length === 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(emptyText);
                        Text.fontSize(14);
                        Text.fontColor('#667085');
                        Text.margin({ top: 24, bottom: 24 });
                    }, Text);
                    Text.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Scroll.create();
                        Scroll.width('100%');
                        Scroll.height(320);
                        Scroll.scrollBar(BarState.Off);
                    }, Scroll);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.width('100%');
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        ForEach.create();
                        const forEachItemGenFunction = _item => {
                            const item = _item;
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Text.create(item);
                                Text.fontSize(13);
                                Text.fontColor('#182431');
                                Text.lineHeight(20);
                                Text.width('100%');
                                Text.padding({ left: 10, right: 10, top: 9, bottom: 9 });
                                Text.backgroundColor('#f7f7ff');
                                Text.borderRadius(8);
                                Text.margin({ bottom: 6 });
                            }, Text);
                            Text.pop();
                        };
                        this.forEachUpdateFunction(elmtId, items, forEachItemGenFunction, (item: string) => item, false, false);
                    }, ForEach);
                    ForEach.pop();
                    Column.pop();
                    Scroll.pop();
                });
            }
        }, If);
        If.pop();
        Column.pop();
    }
    courseDetailDialog(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.width('88%');
            Column.padding(18);
            Column.backgroundColor('#ffffff');
            Column.borderRadius(16);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.width('100%');
            Row.margin({ bottom: 10 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('课程详情');
            Text.fontSize(16);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor('#182431');
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Blank.create();
        }, Blank);
        Blank.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('✕');
            Text.fontSize(18);
            Text.fontColor('#999999');
            Text.onClick(() => {
                this.showDetail = false;
            });
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.detailItem !== null) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.width('100%');
                        Column.padding(14);
                        Column.backgroundColor('#' + '1A' + this.detailColor().substring(1));
                        Column.borderRadius(12);
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(this.detailSafeItem().kcm);
                        Text.fontSize(18);
                        Text.fontColor(this.detailTextColor());
                        Text.fontWeight(FontWeight.Medium);
                        Text.width('100%');
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        If.create();
                        if (this.detailSafeItem().kch.length > 0) {
                            this.ifElseBranchUpdateFunction(0, () => {
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Text.create(this.detailSafeItem().kch + ' | 班级号 ' + this.detailSafeItem().kxh);
                                    Text.fontSize(12);
                                    Text.fontColor(this.detailTextColor());
                                    Text.margin({ top: 4 });
                                    Text.width('100%');
                                }, Text);
                                Text.pop();
                            });
                        }
                        else {
                            this.ifElseBranchUpdateFunction(1, () => {
                            });
                        }
                    }, If);
                    If.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create();
                        Row.width('100%');
                        Row.margin({ top: 10 });
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Image.create({ "id": 16777336, "type": 20000, params: [], "bundleName": "com.lqsy.xdyou", "moduleName": "entry" });
                        Image.width(18);
                        Image.height(18);
                        Image.fillColor(this.detailTextColor());
                        Image.margin({ right: 8 });
                    }, Image);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(this.detailSafeItem().skjs.length > 0 ? this.detailSafeItem().skjs : '未知教师');
                        Text.fontSize(15);
                        Text.fontColor(this.detailTextColor());
                        Text.layoutWeight(1);
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Image.create({ "id": 16777371, "type": 20000, params: [], "bundleName": "com.lqsy.xdyou", "moduleName": "entry" });
                        Image.width(18);
                        Image.height(18);
                        Image.fillColor(this.detailTextColor());
                        Image.margin({ right: 8 });
                    }, Image);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(this.detailSafeItem().jasmc.length > 0 ? this.detailSafeItem().jasmc : '未知教室');
                        Text.fontSize(15);
                        Text.fontColor(this.detailTextColor());
                        Text.layoutWeight(1);
                    }, Text);
                    Text.pop();
                    Row.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create();
                        Row.width('100%');
                        Row.margin({ top: 8 });
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Image.create({ "id": 16777383, "type": 20000, params: [], "bundleName": "com.lqsy.xdyou", "moduleName": "entry" });
                        Image.width(18);
                        Image.height(18);
                        Image.fillColor(this.detailTextColor());
                        Image.margin({ right: 8 });
                    }, Image);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('周' + (parseInt(this.detailSafeItem().skxq) === 7 ? '日' : '一二三四五六'.charAt(parseInt(this.detailSafeItem().skxq) - 1)) +
                            ' 第' + this.detailSafeItem().ksjc + '节到第' + this.detailSafeItem().jsjc + '节 ' +
                            this.sectionStartTime(parseInt(this.detailSafeItem().ksjc)) + '-' +
                            this.sectionEndTime(parseInt(this.detailSafeItem().jsjc)));
                        Text.fontSize(14);
                        Text.fontColor(this.detailTextColor());
                        Text.layoutWeight(1);
                    }, Text);
                    Text.pop();
                    Row.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        // 周次圆点
                        Grid.create();
                        // 周次圆点
                        Grid.columnsTemplate('repeat(10, 1fr)');
                        // 周次圆点
                        Grid.columnsGap(2);
                        // 周次圆点
                        Grid.rowsGap(4);
                        // 周次圆点
                        Grid.height(110);
                        // 周次圆点
                        Grid.width('100%');
                        // 周次圆点
                        Grid.margin({ top: 10 });
                    }, Grid);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        ForEach.create();
                        const forEachItemGenFunction = _item => {
                            const i = _item;
                            {
                                const itemCreation2 = (elmtId, isInitialRender) => {
                                    GridItem.create(() => { }, false);
                                };
                                const observedDeepRender = () => {
                                    this.observeComponentCreation2(itemCreation2, GridItem);
                                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                                        Stack.create({ alignContent: Alignment.Center });
                                        Stack.width('100%');
                                        Stack.height(26);
                                    }, Stack);
                                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                                        Circle.create();
                                        Circle.width(22);
                                        Circle.height(22);
                                        Circle.fill(this.detailSafeItem().skzc.length >= i && this.detailSafeItem().skzc.charAt(i - 1) === '1'
                                            ? '#' + '40' + this.detailColor().substring(1)
                                            : '#00000000');
                                        Circle.stroke(i === this.week ? this.detailColor() : '#00000000');
                                        Circle.strokeWidth(i === this.week ? 2 : 0);
                                    }, Circle);
                                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                                        Text.create(i.toString());
                                        Text.fontSize(10);
                                        Text.fontColor(this.detailSafeItem().skzc.length >= i && this.detailSafeItem().skzc.charAt(i - 1) === '1'
                                            ? '#182431'
                                            : '#99A2AF');
                                    }, Text);
                                    Text.pop();
                                    Stack.pop();
                                    GridItem.pop();
                                };
                                observedDeepRender();
                            }
                        };
                        this.forEachUpdateFunction(elmtId, range(20), forEachItemGenFunction, (i: number) => i.toString(), false, false);
                    }, ForEach);
                    ForEach.pop();
                    // 周次圆点
                    Grid.pop();
                    Column.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
        Column.pop();
    }
    examDetailDialog(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.width('88%');
            Column.padding(18);
            Column.backgroundColor('#ffffff');
            Column.borderRadius(16);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.width('100%');
            Row.margin({ bottom: 10 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('考试详情');
            Text.fontSize(16);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor('#182431');
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Blank.create();
        }, Blank);
        Blank.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('✕');
            Text.fontSize(18);
            Text.fontColor('#999999');
            Text.onClick(() => {
                this.showExamDetail = false;
            });
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.detailExam !== null && this.detailExam !== undefined) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.width('100%');
                        Column.padding(14);
                        Column.backgroundColor('#' + '1A' + this.examColor().substring(1));
                        Column.borderRadius(12);
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(this.examDetailSafeItem().kcm.length > 0 ? this.examDetailSafeItem().kcm : this.examDetailSafeItem().ksmc);
                        Text.fontSize(18);
                        Text.fontColor(this.examTextColor());
                        Text.fontWeight(FontWeight.Medium);
                        Text.width('100%');
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        If.create();
                        if (this.examDetailSafeItem().ksmc.length > 0) {
                            this.ifElseBranchUpdateFunction(0, () => {
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Text.create(this.examDetailSafeItem().ksmc);
                                    Text.fontSize(12);
                                    Text.fontColor(this.examTextColor());
                                    Text.margin({ top: 4 });
                                    Text.width('100%');
                                }, Text);
                                Text.pop();
                            });
                        }
                        else {
                            this.ifElseBranchUpdateFunction(1, () => {
                            });
                        }
                    }, If);
                    If.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create();
                        Row.width('100%');
                        Row.margin({ top: 10 });
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Image.create({ "id": 16777371, "type": 20000, params: [], "bundleName": "com.lqsy.xdyou", "moduleName": "entry" });
                        Image.width(18);
                        Image.height(18);
                        Image.fillColor(this.examTextColor());
                        Image.margin({ right: 8 });
                    }, Image);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('教室：' + (this.examDetailSafeItem().jasmc.length > 0 ? this.examDetailSafeItem().jasmc : '未知教室'));
                        Text.fontSize(15);
                        Text.fontColor(this.examTextColor());
                        Text.layoutWeight(1);
                    }, Text);
                    Text.pop();
                    Row.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create();
                        Row.width('100%');
                        Row.margin({ top: 8 });
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Image.create({ "id": 16777336, "type": 20000, params: [], "bundleName": "com.lqsy.xdyou", "moduleName": "entry" });
                        Image.width(18);
                        Image.height(18);
                        Image.fillColor(this.examTextColor());
                        Image.margin({ right: 8 });
                    }, Image);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('座位号：' + (this.examDetailSafeItem().zw.length > 0 ? this.examDetailSafeItem().zw : '未指定'));
                        Text.fontSize(15);
                        Text.fontColor(this.examTextColor());
                        Text.layoutWeight(1);
                    }, Text);
                    Text.pop();
                    Row.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create();
                        Row.width('100%');
                        Row.margin({ top: 8 });
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Image.create({ "id": 16777383, "type": 20000, params: [], "bundleName": "com.lqsy.xdyou", "moduleName": "entry" });
                        Image.width(18);
                        Image.height(18);
                        Image.fillColor(this.examTextColor());
                        Image.margin({ right: 8 });
                    }, Image);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(this.examDetailSafeItem().kssjms.length > 0 ? this.examDetailSafeItem().kssjms : this.examDetailSafeItem().ksrq);
                        Text.fontSize(14);
                        Text.fontColor(this.examTextColor());
                        Text.layoutWeight(1);
                    }, Text);
                    Text.pop();
                    Row.pop();
                    Column.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
        Column.pop();
    }
    addClassDialog(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.width('90%');
            Column.padding(18);
            Column.backgroundColor('#ffffff');
            Column.borderRadius(16);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.width('100%');
            Row.margin({ bottom: 10 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('添加课程信息');
            Text.fontSize(16);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor('#182431');
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Blank.create();
        }, Blank);
        Blank.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('✕');
            Text.fontSize(18);
            Text.fontColor('#999999');
            Text.onClick(() => {
                this.showAddClass = false;
            });
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            TextInput.create({ placeholder: '课程名称', text: this.addName });
            TextInput.width('100%');
            TextInput.height(40);
            TextInput.fontSize(14);
            TextInput.backgroundColor('#f7f7ff');
            TextInput.borderRadius(8);
            TextInput.padding({ left: 10, right: 10 });
            TextInput.margin({ bottom: 8 });
            TextInput.onChange((v: string) => {
                this.addName = v;
            });
        }, TextInput);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            TextInput.create({ placeholder: '教师（可选）', text: this.addTeacher });
            TextInput.width('100%');
            TextInput.height(40);
            TextInput.fontSize(14);
            TextInput.backgroundColor('#f7f7ff');
            TextInput.borderRadius(8);
            TextInput.padding({ left: 10, right: 10 });
            TextInput.margin({ bottom: 8 });
            TextInput.onChange((v: string) => {
                this.addTeacher = v;
            });
        }, TextInput);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            TextInput.create({ placeholder: '教室（可选）', text: this.addRoom });
            TextInput.width('100%');
            TextInput.height(40);
            TextInput.fontSize(14);
            TextInput.backgroundColor('#f7f7ff');
            TextInput.borderRadius(8);
            TextInput.padding({ left: 10, right: 10 });
            TextInput.margin({ bottom: 8 });
            TextInput.onChange((v: string) => {
                this.addRoom = v;
            });
        }, TextInput);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.width('100%');
            Row.margin({ top: 6 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('星期');
            Text.fontSize(13);
            Text.fontColor('#667085');
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            ForEach.create();
            const forEachItemGenFunction = _item => {
                const d = _item;
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Text.create(d === 7 ? '日' : d.toString());
                    Text.fontSize(13);
                    Text.fontColor(this.addDay === d ? '#ffffff' : '#182431');
                    Text.width(32);
                    Text.height(30);
                    Text.textAlign(TextAlign.Center);
                    Text.backgroundColor(this.addDay === d ? '#3f5f90' : '#f7f7ff');
                    Text.borderRadius(6);
                    Text.margin({ left: 4 });
                    Text.onClick(() => {
                        this.addDay = d;
                    });
                }, Text);
                Text.pop();
            };
            this.forEachUpdateFunction(elmtId, range(7), forEachItemGenFunction, (d: number) => 'day' + d.toString(), false, false);
        }, ForEach);
        ForEach.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.width('100%');
            Row.margin({ top: 8 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('节次');
            Text.fontSize(13);
            Text.fontColor('#667085');
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('开始');
            Text.fontSize(13);
            Text.fontColor('#99A2AF');
            Text.margin({ left: 8 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            ForEach.create();
            const forEachItemGenFunction = _item => {
                const s = _item;
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Text.create(s.toString());
                    Text.fontSize(12);
                    Text.fontColor(this.addStart === s ? '#ffffff' : '#182431');
                    Text.width(28);
                    Text.height(26);
                    Text.textAlign(TextAlign.Center);
                    Text.backgroundColor(this.addStart === s ? '#3f5f90' : '#f7f7ff');
                    Text.borderRadius(5);
                    Text.margin({ left: 3 });
                    Text.onClick(() => {
                        this.addStart = s;
                    });
                }, Text);
                Text.pop();
            };
            this.forEachUpdateFunction(elmtId, range(11), forEachItemGenFunction, (s: number) => 'st' + s.toString(), false, false);
        }, ForEach);
        ForEach.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.width('100%');
            Row.margin({ top: 8 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('结束');
            Text.fontSize(13);
            Text.fontColor('#99A2AF');
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            ForEach.create();
            const forEachItemGenFunction = _item => {
                const s = _item;
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Text.create(s.toString());
                    Text.fontSize(12);
                    Text.fontColor(this.addEnd === s ? '#ffffff' : '#182431');
                    Text.width(28);
                    Text.height(26);
                    Text.textAlign(TextAlign.Center);
                    Text.backgroundColor(this.addEnd === s ? '#3f5f90' : '#f7f7ff');
                    Text.borderRadius(5);
                    Text.margin({ left: 3 });
                    Text.onClick(() => {
                        this.addEnd = s;
                    });
                }, Text);
                Text.pop();
            };
            this.forEachUpdateFunction(elmtId, range(11), forEachItemGenFunction, (s: number) => 'en' + s.toString(), false, false);
        }, ForEach);
        ForEach.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.margin({ top: 12 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel('取消');
            Button.width(96);
            Button.height(36);
            Button.fontSize(14);
            Button.backgroundColor('#E5E8EA');
            Button.fontColor('#182431');
            Button.onClick(() => {
                this.showAddClass = false;
            });
        }, Button);
        Button.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel('添加');
            Button.width(96);
            Button.height(36);
            Button.fontSize(14);
            Button.backgroundColor('#3f5f90');
            Button.fontColor('#ffffff');
            Button.margin({ left: 12 });
            Button.onClick(() => {
                this.saveCustom();
            });
        }, Button);
        Button.pop();
        Row.pop();
        Column.pop();
    }
    semesterDialog(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.width('82%');
            Column.padding(20);
            Column.backgroundColor('#ffffff');
            Column.borderRadius(16);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('切换课程表学期');
            Text.fontSize(16);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor('#182431');
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('学年与学期滚动选择');
            Text.fontSize(12);
            Text.fontColor('#667085');
            Text.margin({ top: 6 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 三个滚轮：起始学年 → 结束学年（强制 = 起始+1） → 学期
            Row.create();
            // 三个滚轮：起始学年 → 结束学年（强制 = 起始+1） → 学期
            Row.width('100%');
            // 三个滚轮：起始学年 → 结束学年（强制 = 起始+1） → 学期
            Row.justifyContent(FlexAlign.SpaceEvenly);
            // 三个滚轮：起始学年 → 结束学年（强制 = 起始+1） → 学期
            Row.margin({ top: 8 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 起始学年
            Column.create();
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('起始学年');
            Text.fontSize(12);
            Text.fontColor('#667085');
            Text.margin({ bottom: 4 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            TextPicker.create({ range: this.semesterYears, selected: this.semesterStartYearIndex });
            TextPicker.height(150);
            TextPicker.width(96);
            TextPicker.textStyle({ color: '#182431', font: { size: 16 } });
            TextPicker.selectedTextStyle({ color: '#3f5f90', font: { size: 18, weight: FontWeight.Medium } });
            TextPicker.onChange((value: string | string[], index: number | number[]) => {
                const i: number = Array.isArray(index) ? index[0] : index;
                const y: number = parseInt(this.semesterYears[i]);
                if (!isNaN(y)) {
                    this.semesterStartYear = y;
                    this.semesterEndYear = y + 1;
                    this.semesterStartYearIndex = i;
                    // 强制连带滚动结束学年
                    this.semesterEndYearIndex = Math.max(0, this.semesterYears.indexOf((y + 1).toString()));
                }
            });
        }, TextPicker);
        TextPicker.pop();
        // 起始学年
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 结束学年
            Column.create();
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('结束学年');
            Text.fontSize(12);
            Text.fontColor('#667085');
            Text.margin({ bottom: 4 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            TextPicker.create({ range: this.semesterYears, selected: this.semesterEndYearIndex });
            TextPicker.height(150);
            TextPicker.width(96);
            TextPicker.textStyle({ color: '#182431', font: { size: 16 } });
            TextPicker.selectedTextStyle({ color: '#3f5f90', font: { size: 18, weight: FontWeight.Medium } });
            TextPicker.onChange((value: string | string[], index: number | number[]) => {
                // 结束学年被强制 = 起始+1，滚到别的值也立即回弹
                const i: number = Array.isArray(index) ? index[0] : index;
                const y: number = parseInt(this.semesterYears[i]);
                if (!isNaN(y) && y !== this.semesterStartYear + 1) {
                    this.semesterEndYearIndex = Math.max(0, this.semesterYears.indexOf((this.semesterStartYear + 1).toString()));
                }
                else if (!isNaN(y)) {
                    this.semesterEndYearIndex = i;
                }
            });
        }, TextPicker);
        TextPicker.pop();
        // 结束学年
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 学期
            Column.create();
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('学期');
            Text.fontSize(12);
            Text.fontColor('#667085');
            Text.margin({ bottom: 4 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            TextPicker.create({ range: this.semesterTerms, selected: this.semesterTermIndex });
            TextPicker.height(150);
            TextPicker.width(110);
            TextPicker.textStyle({ color: '#182431', font: { size: 14 } });
            TextPicker.selectedTextStyle({ color: '#3f5f90', font: { size: 16, weight: FontWeight.Medium } });
            TextPicker.onChange((value: string | string[], index: number | number[]) => {
                const i: number = Array.isArray(index) ? index[0] : index;
                this.semesterTermIndex = i;
                this.semesterTerm = i + 1;
            });
        }, TextPicker);
        TextPicker.pop();
        // 学期
        Column.pop();
        // 三个滚轮：起始学年 → 结束学年（强制 = 起始+1） → 学期
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.margin({ top: 16 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel('取消');
            Button.width(96);
            Button.height(36);
            Button.fontSize(14);
            Button.backgroundColor('#E5E8EA');
            Button.fontColor('#182431');
            Button.onClick(() => {
                this.showSemesterDialog = false;
            });
        }, Button);
        Button.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel('确定');
            Button.width(96);
            Button.height(36);
            Button.fontSize(14);
            Button.backgroundColor('#3f5f90');
            Button.fontColor('#ffffff');
            Button.margin({ left: 12 });
            Button.onClick(() => {
                this.saveSemester();
            });
        }, Button);
        Button.pop();
        Row.pop();
        Column.pop();
    }
    // ==================== 主界面 ====================
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Stack.create();
            Stack.width('100%');
            Stack.height('100%');
            Stack.backgroundColor('#fefefe');
        }, Stack);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.bgShow && this.bgPath.length > 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Image.create(this.bgPath);
                        Image.width('100%');
                        Image.height('100%');
                        Image.objectFit(ImageFit.Cover);
                        Image.opacity(0.35);
                    }, Image);
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.width('100%');
            Column.height('100%');
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.width('100%');
            Row.height(48);
            Row.padding({ left: 14, right: 0 });
            Row.backgroundColor('#ffffff');
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Image.create({ "id": 16777346, "type": 20000, params: [], "bundleName": "com.lqsy.xdyou", "moduleName": "entry" });
            Image.width(22);
            Image.height(22);
            Image.objectFit(ImageFit.Contain);
            Image.onClick(() => {
                router.back();
            });
        }, Image);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('我的日程表');
            Text.fontSize(17);
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor('#182431');
            Text.margin({ left: 12 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Blank.create();
        }, Blank);
        Blank.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.semesterText);
            Text.fontSize(12);
            Text.fontColor('#667085');
            Text.margin({ right: 12 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Image.create({ "id": 16777363, "type": 20000, params: [], "bundleName": "com.lqsy.xdyou", "moduleName": "entry" });
            Image.width(22);
            Image.height(22);
            Image.objectFit(ImageFit.Contain);
            Image.margin({ right: 14 });
            Image.onClick(() => {
                this.showMenu = !this.showMenu;
            });
        }, Image);
        Row.pop();
        this.weekChips.bind(this)();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.loading) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.width('100%');
                        Column.layoutWeight(1);
                        Column.justifyContent(FlexAlign.Center);
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        LoadingProgress.create();
                        LoadingProgress.width(36);
                        LoadingProgress.height(36);
                        LoadingProgress.color('#3f5f90');
                    }, LoadingProgress);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('正在加载课表...');
                        Text.fontSize(13);
                        Text.fontColor('#667085');
                        Text.margin({ top: 10 });
                    }, Text);
                    Text.pop();
                    Column.pop();
                });
            }
            else if (this.errorText.length > 0 && this.courses.length === 0 && this.customClasses.length === 0) {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.width('100%');
                        Column.layoutWeight(1);
                        Column.justifyContent(FlexAlign.Center);
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(this.errorText);
                        Text.fontSize(14);
                        Text.fontColor('#667085');
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Button.createWithLabel('重新加载');
                        Button.fontSize(14);
                        Button.height(38);
                        Button.backgroundColor('#3f5f90');
                        Button.fontColor('#ffffff');
                        Button.margin({ top: 14 });
                        Button.onClick(() => {
                            this.loadData(true);
                        });
                    }, Button);
                    Button.pop();
                    Column.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(2, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Scroll.create();
                        Scroll.width('100%');
                        Scroll.layoutWeight(1);
                        Scroll.scrollBar(BarState.Off);
                        Scroll.edgeEffect(EdgeEffect.None);
                    }, Scroll);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create();
                        Row.width('100%');
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.width(LEFT_ROW);
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create((this.weekDates(this.week)[0].getMonth() + 1).toString() + '月');
                        Text.fontSize(14);
                        Text.fontColor('#182431');
                        Text.textAlign(TextAlign.Center);
                        Text.width(LEFT_ROW);
                        Text.height(MID_ROW_HEIGHT);
                    }, Text);
                    Text.pop();
                    this.leftColumn.bind(this)();
                    Column.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Swiper.create(this.swiperController);
                        Swiper.width(this.gridW - LEFT_ROW);
                        Swiper.height(MID_ROW_HEIGHT + this.gridH);
                        Swiper.index(this.week - 1);
                        Swiper.indicator(false);
                        Swiper.loop(false);
                        Swiper.onChange((index: number) => {
                            this.week = index + 1;
                            this.scrollWeekChips(index + 1);
                        });
                    }, Swiper);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        ForEach.create();
                        const forEachItemGenFunction = _item => {
                            const w = _item;
                            this.weekSwipePage.bind(this)(w);
                        };
                        this.forEachUpdateFunction(elmtId, range(this.maxWeek), forEachItemGenFunction, (w: number) => w.toString(), false, false);
                    }, ForEach);
                    ForEach.pop();
                    Swiper.pop();
                    Row.pop();
                    Scroll.pop();
                });
            }
        }, If);
        If.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.showMenu) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Stack.create({ alignContent: Alignment.TopEnd });
                        Stack.width('100%');
                        Stack.height('100%');
                    }, Stack);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.width('100%');
                        Column.height('100%');
                        Column.backgroundColor(0x22000000);
                        Column.onClick(() => {
                            this.showMenu = false;
                        });
                    }, Column);
                    Column.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.margin({ top: 50, right: 8 });
                    }, Column);
                    this.menuCard.bind(this)();
                    Column.pop();
                    Stack.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.showDetail) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Stack.create({ alignContent: Alignment.Center });
                        Stack.width('100%');
                        Stack.height('100%');
                    }, Stack);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.width('100%');
                        Column.height('100%');
                        Column.backgroundColor(0x66000000);
                        Column.onClick(() => {
                            this.showDetail = false;
                        });
                    }, Column);
                    Column.pop();
                    this.courseDetailDialog.bind(this)();
                    Stack.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.showExamDetail) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Stack.create({ alignContent: Alignment.Center });
                        Stack.width('100%');
                        Stack.height('100%');
                    }, Stack);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.width('100%');
                        Column.height('100%');
                        Column.backgroundColor(0x66000000);
                        Column.onClick(() => {
                            this.showExamDetail = false;
                        });
                    }, Column);
                    Column.pop();
                    this.examDetailDialog.bind(this)();
                    Stack.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.showAddClass) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Stack.create({ alignContent: Alignment.Center });
                        Stack.width('100%');
                        Stack.height('100%');
                    }, Stack);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.width('100%');
                        Column.height('100%');
                        Column.backgroundColor(0x66000000);
                        Column.onClick(() => {
                            this.showAddClass = false;
                        });
                    }, Column);
                    Column.pop();
                    this.addClassDialog.bind(this)();
                    Stack.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.showSemesterDialog) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Stack.create({ alignContent: Alignment.Center });
                        Stack.width('100%');
                        Stack.height('100%');
                    }, Stack);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.width('100%');
                        Column.height('100%');
                        Column.backgroundColor(0x66000000);
                        Column.onClick(() => {
                            this.showSemesterDialog = false;
                        });
                    }, Column);
                    Column.pop();
                    this.semesterDialog.bind(this)();
                    Stack.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.dialogKind.length > 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Stack.create({ alignContent: Alignment.Center });
                        Stack.width('100%');
                        Stack.height('100%');
                    }, Stack);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.width('100%');
                        Column.height('100%');
                        Column.backgroundColor(0x66000000);
                        Column.onClick(() => {
                            this.dialogKind = '';
                        });
                    }, Column);
                    Column.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        If.create();
                        if (this.dialogKind === 'A') {
                            this.ifElseBranchUpdateFunction(0, () => {
                                this.listDialog.bind(this)('查看未安排课程信息', this.unscheduled.map((u: UnscheduledCourse) => u.name + (u.teacher.length > 0 ? ' · ' + u.teacher : '')), '没有未安排的课程');
                            });
                        }
                        else if (this.dialogKind === 'B') {
                            this.ifElseBranchUpdateFunction(1, () => {
                                this.listDialog.bind(this)('查看课程安排调整信息', this.changeItems(), '没有课程调整信息');
                            });
                        }
                        else {
                            this.ifElseBranchUpdateFunction(2, () => {
                            });
                        }
                    }, If);
                    If.pop();
                    Stack.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
        Stack.pop();
    }
    rerender() {
        this.updateDirtyElements();
    }
    static getEntryName(): string {
        return "Classtable";
    }
}
registerNamedRoute(() => new Classtable(undefined, {}), "", { bundleName: "com.lqsy.xdyou", moduleName: "entry", pagePath: "pages/Classtable", pageFullPath: "entry/src/main/ets/pages/Classtable", integratedHsp: "false", moduleType: "followWithHap" });
