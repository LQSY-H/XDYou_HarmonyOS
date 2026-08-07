if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface Home_Params {
    accentColor?: string;
    elecRemain?: string;
    elecReadTime?: string;
    libBorrow?: string;
    libOverdue?: string;
    cardBalance?: string;
    cardConsume?: string;
    cardConsumeDate?: string;
    netUsed?: string;
    netDevices?: string;
    greeting?: string;
    currentWeek?: number;
    isGuest?: boolean;
    refreshing?: boolean;
    versionText?: string;
    todayClasses?: ClassItemModel[];
    classLoaded?: boolean;
    statusBarHeight?: number;
    showQrDialog?: boolean;
    qrPm?: image.PixelMap | null;
    endCheckTimer?: number;
    smallFunctions?: SmallFunctionItem[];
}
import router from "@ohos:router";
import { PreferenceUtil } from "@normalized:N&&&entry/src/main/ets/common/database/PreferenceUtil&";
import image from "@ohos:multimedia.image";
import util from "@ohos:util";
import window from "@ohos:window";
import { HomeDataProvider } from "@normalized:N&&&entry/src/main/ets/services/HomeDataProvider&";
import { EhallService, SemesterUtil } from "@normalized:N&&&entry/src/main/ets/services/EhallService&";
import { ClassService } from "@normalized:N&&&entry/src/main/ets/services/ClassService&";
import { SYSJ_SECTION_TIMES } from "@normalized:N&&&entry/src/main/ets/services/Models&";
import type { ClassItemModel } from "@normalized:N&&&entry/src/main/ets/services/Models&";
import { VersionService } from "@normalized:N&&&entry/src/main/ets/services/VersionService&";
import { SchoolCardService } from "@normalized:N&&&entry/src/main/ets/services/SchoolCardService&";
import { ToastUtil } from "@normalized:N&&&entry/src/main/ets/common/utils/ToastUtil&";
const HOME_COURSE_COLORS: string[] = [
    '#e15759', '#4e79a7', '#59a14f', '#edc948', '#f28e2b',
    '#76b7b2', '#b07aa1', '#3f5f90', '#d37295', '#9c755f'
];
class HomeFunctionItem {
    title: string = '';
    subtitle: string = '';
    icon: Resource = { "id": 16777357, "type": 20000, params: [], "bundleName": "com.lqsy.xdyou", "moduleName": "entry" };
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
    icon: Resource = { "id": 16777357, "type": 20000, params: [], "bundleName": "com.lqsy.xdyou", "moduleName": "entry" };
    route: string = '';
    constructor(title: string, icon: Resource, route: string) {
        this.title = title;
        this.icon = icon;
        this.route = route;
    }
}
export default class Home extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__accentColor = this.createStorageLink('accent_color', '#3f5f90', "accentColor");
        this.__elecRemain = this.createStorageLink('home_elec_remain', '—', "elecRemain");
        this.__elecReadTime = this.createStorageLink('home_elec_readtime', '—', "elecReadTime");
        this.__libBorrow = this.createStorageLink('home_lib_borrow', '—', "libBorrow");
        this.__libOverdue = this.createStorageLink('home_lib_overdue', '—', "libOverdue");
        this.__cardBalance = this.createStorageLink('home_card_balance', '—', "cardBalance");
        this.__cardConsume = this.createStorageLink('home_card_consume', '—', "cardConsume");
        this.__cardConsumeDate = this.createStorageLink('home_card_consume_date', '—', "cardConsumeDate");
        this.__netUsed = this.createStorageLink('home_net_used', '—', "netUsed");
        this.__netDevices = this.createStorageLink('home_net_devices', '—', "netDevices");
        this.__greeting = new ObservedPropertySimplePU('下午好', this, "greeting");
        this.__currentWeek = new ObservedPropertySimplePU(1, this, "currentWeek");
        this.__isGuest = new ObservedPropertySimplePU(false, this, "isGuest");
        this.__refreshing = new ObservedPropertySimplePU(false, this, "refreshing");
        this.__versionText = new ObservedPropertySimplePU('', this, "versionText");
        this.__todayClasses = new ObservedPropertyObjectPU([], this, "todayClasses");
        this.__classLoaded = new ObservedPropertySimplePU(false, this, "classLoaded");
        this.__statusBarHeight = new ObservedPropertySimplePU(0, this, "statusBarHeight");
        this.__showQrDialog = new ObservedPropertySimplePU(false, this, "showQrDialog");
        this.__qrPm = new ObservedPropertyObjectPU(null, this, "qrPm");
        this.endCheckTimer = -1;
        this.smallFunctions = [
            new SmallFunctionItem('成绩查询', { "id": 16777357, "type": 20000, params: [], "bundleName": "com.lqsy.xdyou", "moduleName": "entry" }, 'pages/Score'),
            new SmallFunctionItem('考试安排', { "id": 16777355, "type": 20000, params: [], "bundleName": "com.lqsy.xdyou", "moduleName": "entry" }, 'pages/Exam'),
            new SmallFunctionItem('空闲教室', { "id": 16777345, "type": 20000, params: [], "bundleName": "com.lqsy.xdyou", "moduleName": "entry" }, 'pages/EmptyClassroom'),
            new SmallFunctionItem('考勤查询', { "id": 16777344, "type": 20000, params: [], "bundleName": "com.lqsy.xdyou", "moduleName": "entry" }, 'pages/Attendance'),
            new SmallFunctionItem('校园网', { "id": 16777364, "type": 20000, params: [], "bundleName": "com.lqsy.xdyou", "moduleName": "entry" }, 'pages/SchoolNet'),
            new SmallFunctionItem('宿舍水机', { "id": 16777386, "type": 20000, params: [], "bundleName": "com.lqsy.xdyou", "moduleName": "entry" }, 'pages/DormWater'),
            new SmallFunctionItem('实验信息', { "id": 16777367, "type": 20000, params: [], "bundleName": "com.lqsy.xdyou", "moduleName": "entry" }, 'pages/Experiment'),
            new SmallFunctionItem('体育信息', { "id": 16777380, "type": 20000, params: [], "bundleName": "com.lqsy.xdyou", "moduleName": "entry" }, 'pages/Sport')
        ];
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: Home_Params) {
        if (params.greeting !== undefined) {
            this.greeting = params.greeting;
        }
        if (params.currentWeek !== undefined) {
            this.currentWeek = params.currentWeek;
        }
        if (params.isGuest !== undefined) {
            this.isGuest = params.isGuest;
        }
        if (params.refreshing !== undefined) {
            this.refreshing = params.refreshing;
        }
        if (params.versionText !== undefined) {
            this.versionText = params.versionText;
        }
        if (params.todayClasses !== undefined) {
            this.todayClasses = params.todayClasses;
        }
        if (params.classLoaded !== undefined) {
            this.classLoaded = params.classLoaded;
        }
        if (params.statusBarHeight !== undefined) {
            this.statusBarHeight = params.statusBarHeight;
        }
        if (params.showQrDialog !== undefined) {
            this.showQrDialog = params.showQrDialog;
        }
        if (params.qrPm !== undefined) {
            this.qrPm = params.qrPm;
        }
        if (params.endCheckTimer !== undefined) {
            this.endCheckTimer = params.endCheckTimer;
        }
        if (params.smallFunctions !== undefined) {
            this.smallFunctions = params.smallFunctions;
        }
    }
    updateStateVars(params: Home_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__accentColor.purgeDependencyOnElmtId(rmElmtId);
        this.__elecRemain.purgeDependencyOnElmtId(rmElmtId);
        this.__elecReadTime.purgeDependencyOnElmtId(rmElmtId);
        this.__libBorrow.purgeDependencyOnElmtId(rmElmtId);
        this.__libOverdue.purgeDependencyOnElmtId(rmElmtId);
        this.__cardBalance.purgeDependencyOnElmtId(rmElmtId);
        this.__cardConsume.purgeDependencyOnElmtId(rmElmtId);
        this.__cardConsumeDate.purgeDependencyOnElmtId(rmElmtId);
        this.__netUsed.purgeDependencyOnElmtId(rmElmtId);
        this.__netDevices.purgeDependencyOnElmtId(rmElmtId);
        this.__greeting.purgeDependencyOnElmtId(rmElmtId);
        this.__currentWeek.purgeDependencyOnElmtId(rmElmtId);
        this.__isGuest.purgeDependencyOnElmtId(rmElmtId);
        this.__refreshing.purgeDependencyOnElmtId(rmElmtId);
        this.__versionText.purgeDependencyOnElmtId(rmElmtId);
        this.__todayClasses.purgeDependencyOnElmtId(rmElmtId);
        this.__classLoaded.purgeDependencyOnElmtId(rmElmtId);
        this.__statusBarHeight.purgeDependencyOnElmtId(rmElmtId);
        this.__showQrDialog.purgeDependencyOnElmtId(rmElmtId);
        this.__qrPm.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__accentColor.aboutToBeDeleted();
        this.__elecRemain.aboutToBeDeleted();
        this.__elecReadTime.aboutToBeDeleted();
        this.__libBorrow.aboutToBeDeleted();
        this.__libOverdue.aboutToBeDeleted();
        this.__cardBalance.aboutToBeDeleted();
        this.__cardConsume.aboutToBeDeleted();
        this.__cardConsumeDate.aboutToBeDeleted();
        this.__netUsed.aboutToBeDeleted();
        this.__netDevices.aboutToBeDeleted();
        this.__greeting.aboutToBeDeleted();
        this.__currentWeek.aboutToBeDeleted();
        this.__isGuest.aboutToBeDeleted();
        this.__refreshing.aboutToBeDeleted();
        this.__versionText.aboutToBeDeleted();
        this.__todayClasses.aboutToBeDeleted();
        this.__classLoaded.aboutToBeDeleted();
        this.__statusBarHeight.aboutToBeDeleted();
        this.__showQrDialog.aboutToBeDeleted();
        this.__qrPm.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __accentColor: ObservedPropertyAbstractPU<string>;
    get accentColor() {
        return this.__accentColor.get();
    }
    set accentColor(newValue: string) {
        this.__accentColor.set(newValue);
    }
    private __elecRemain: ObservedPropertyAbstractPU<string>;
    get elecRemain() {
        return this.__elecRemain.get();
    }
    set elecRemain(newValue: string) {
        this.__elecRemain.set(newValue);
    }
    private __elecReadTime: ObservedPropertyAbstractPU<string>;
    get elecReadTime() {
        return this.__elecReadTime.get();
    }
    set elecReadTime(newValue: string) {
        this.__elecReadTime.set(newValue);
    }
    private __libBorrow: ObservedPropertyAbstractPU<string>;
    get libBorrow() {
        return this.__libBorrow.get();
    }
    set libBorrow(newValue: string) {
        this.__libBorrow.set(newValue);
    }
    private __libOverdue: ObservedPropertyAbstractPU<string>;
    get libOverdue() {
        return this.__libOverdue.get();
    }
    set libOverdue(newValue: string) {
        this.__libOverdue.set(newValue);
    }
    private __cardBalance: ObservedPropertyAbstractPU<string>;
    get cardBalance() {
        return this.__cardBalance.get();
    }
    set cardBalance(newValue: string) {
        this.__cardBalance.set(newValue);
    }
    private __cardConsume: ObservedPropertyAbstractPU<string>;
    get cardConsume() {
        return this.__cardConsume.get();
    }
    set cardConsume(newValue: string) {
        this.__cardConsume.set(newValue);
    }
    private __cardConsumeDate: ObservedPropertyAbstractPU<string>;
    get cardConsumeDate() {
        return this.__cardConsumeDate.get();
    }
    set cardConsumeDate(newValue: string) {
        this.__cardConsumeDate.set(newValue);
    }
    private __netUsed: ObservedPropertyAbstractPU<string>;
    get netUsed() {
        return this.__netUsed.get();
    }
    set netUsed(newValue: string) {
        this.__netUsed.set(newValue);
    }
    private __netDevices: ObservedPropertyAbstractPU<string>;
    get netDevices() {
        return this.__netDevices.get();
    }
    set netDevices(newValue: string) {
        this.__netDevices.set(newValue);
    }
    private __greeting: ObservedPropertySimplePU<string>;
    get greeting() {
        return this.__greeting.get();
    }
    set greeting(newValue: string) {
        this.__greeting.set(newValue);
    }
    private __currentWeek: ObservedPropertySimplePU<number>;
    get currentWeek() {
        return this.__currentWeek.get();
    }
    set currentWeek(newValue: number) {
        this.__currentWeek.set(newValue);
    }
    private __isGuest: ObservedPropertySimplePU<boolean>;
    get isGuest() {
        return this.__isGuest.get();
    }
    set isGuest(newValue: boolean) {
        this.__isGuest.set(newValue);
    }
    private __refreshing: ObservedPropertySimplePU<boolean>;
    get refreshing() {
        return this.__refreshing.get();
    }
    set refreshing(newValue: boolean) {
        this.__refreshing.set(newValue);
    }
    private __versionText: ObservedPropertySimplePU<string>;
    get versionText() {
        return this.__versionText.get();
    }
    set versionText(newValue: string) {
        this.__versionText.set(newValue);
    }
    private __todayClasses: ObservedPropertyObjectPU<ClassItemModel[]>;
    get todayClasses() {
        return this.__todayClasses.get();
    }
    set todayClasses(newValue: ClassItemModel[]) {
        this.__todayClasses.set(newValue);
    }
    private __classLoaded: ObservedPropertySimplePU<boolean>;
    get classLoaded() {
        return this.__classLoaded.get();
    }
    set classLoaded(newValue: boolean) {
        this.__classLoaded.set(newValue);
    }
    private __statusBarHeight: ObservedPropertySimplePU<number>;
    get statusBarHeight() {
        return this.__statusBarHeight.get();
    }
    set statusBarHeight(newValue: number) {
        this.__statusBarHeight.set(newValue);
    }
    private __showQrDialog: ObservedPropertySimplePU<boolean>;
    get showQrDialog() {
        return this.__showQrDialog.get();
    }
    set showQrDialog(newValue: boolean) {
        this.__showQrDialog.set(newValue);
    }
    private __qrPm: ObservedPropertyObjectPU<image.PixelMap | null>;
    get qrPm() {
        return this.__qrPm.get();
    }
    set qrPm(newValue: image.PixelMap | null) {
        this.__qrPm.set(newValue);
    }
    private endCheckTimer: number;
    private smallFunctions: SmallFunctionItem[];
    aboutToAppear(): void {
        this.loadStatusBarHeight();
        const hour: number = new Date().getHours();
        if (hour < 6) {
            this.greeting = '夜深了';
        }
        else if (hour < 12) {
            this.greeting = '上午好';
        }
        else if (hour < 18) {
            this.greeting = '下午好';
        }
        else {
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
        }
        catch (e) {
        }
    }
    private checkUpdate(): void {
        VersionService.checkForUpdate().then((info) => {
            if (info !== null) {
                ToastUtil.show('发现新版本：' + info.version);
            }
            else {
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
                    }
                    catch (e) {
                        semCode = SemesterUtil.getCurrentSemesterCode();
                    }
                }
                // 确保当前学期开学日/周数已同步，周数显示与学校一致
                try {
                    await SemesterUtil.ensureCalendar(semCode);
                }
                catch (e) {
                }
                const sid: string = PreferenceUtil.getString('ids_account');
                // 从学校校历接口取真实开学日（cxjcs.do → XQKSRQ），周数以此为准
                this.currentWeek = SemesterUtil.calcCurrentWeekFromNow();
                await HomeDataProvider.load();
                await this.loadTodayClasses(semCode, sid);
            }
            this.currentWeek = SemesterUtil.calcCurrentWeekFromNow();
        }
        catch (e) {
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
        }
        catch (e) {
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
        const remaining: ClassItemModel[] = this.todayClasses.filter((c: ClassItemModel) => !this.isSectionEnded(c.jsjc));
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
    fourFunction(item: HomeFunctionItem, showQr: boolean = false, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.width('100%');
            Row.margin({ top: 16, bottom: 16 });
            Row.onClick(() => {
                router.pushUrl({ url: item.route });
            });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Image.create(item.icon);
            Image.width(28);
            Image.height(28);
            Image.margin({ left: 16, right: 16 });
            Image.fillColor(this.accentColor);
        }, Image);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.alignItems(HorizontalAlign.Start);
            Column.layoutWeight(1);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(item.title);
            Text.fontSize(16);
            Text.margin({ bottom: 2 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(item.subtitle);
            Text.fontSize(12);
        }, Text);
        Text.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (showQr) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        // 支付码按钮：深蓝圆角矩形边框，内含 icon + “支付码”文字
                        Row.create();
                        // 支付码按钮：深蓝圆角矩形边框，内含 icon + “支付码”文字
                        Row.height(30);
                        // 支付码按钮：深蓝圆角矩形边框，内含 icon + “支付码”文字
                        Row.padding({ left: 10, right: 10 });
                        // 支付码按钮：深蓝圆角矩形边框，内含 icon + “支付码”文字
                        Row.borderRadius(8);
                        // 支付码按钮：深蓝圆角矩形边框，内含 icon + “支付码”文字
                        Row.border({ width: 1.5, color: this.accentColor });
                        // 支付码按钮：深蓝圆角矩形边框，内含 icon + “支付码”文字
                        Row.margin({ right: 16 });
                        // 支付码按钮：深蓝圆角矩形边框，内含 icon + “支付码”文字
                        Row.justifyContent(FlexAlign.Center);
                        // 支付码按钮：深蓝圆角矩形边框，内含 icon + “支付码”文字
                        Row.alignItems(VerticalAlign.Center);
                        // 支付码按钮：深蓝圆角矩形边框，内含 icon + “支付码”文字
                        Row.onClick(() => {
                            this.loadQr();
                        });
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Image.create({ "id": 16777374, "type": 20000, params: [], "bundleName": "com.lqsy.xdyou", "moduleName": "entry" });
                        Image.width(18);
                        Image.height(18);
                        Image.objectFit(ImageFit.Contain);
                        Image.fillColor(this.accentColor);
                    }, Image);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('支付码');
                        Text.fontSize(12);
                        Text.fontColor(this.accentColor);
                        Text.margin({ left: 4 });
                    }, Text);
                    Text.pop();
                    // 支付码按钮：深蓝圆角矩形边框，内含 icon + “支付码”文字
                    Row.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
        Row.pop();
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
        }
        catch (e) {
            ToastUtil.show('付款码加载失败');
        }
    }
    qrDialog(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.width('82%');
            Column.padding(20);
            Column.backgroundColor('#ffffff');
            Column.borderRadius(16);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.width('100%');
            Row.margin({ bottom: 14 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('支付码');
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
                this.showQrDialog = false;
            });
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.qrPm !== null) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Image.create(this.qrPm);
                        Image.width(200);
                        Image.height(200);
                        Image.objectFit(ImageFit.Contain);
                        Image.backgroundColor('#ffffff');
                        Image.padding(8);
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
            Button.createWithLabel('重新加载');
            Button.fontSize(13);
            Button.height(34);
            Button.backgroundColor('#f7f7ff');
            Button.fontColor('#3f5f90');
            Button.margin({ top: 12 });
            Button.onClick(() => {
                this.loadQr();
            });
        }, Button);
        Button.pop();
        Column.pop();
    }
    smallCell(item: SmallFunctionItem, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.width('100%');
            Column.margin({ top: 14, bottom: 14 });
            Column.onClick(() => {
                router.pushUrl({ url: item.route });
            });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Image.create(item.icon);
            Image.height(28);
            Image.fillColor(this.accentColor);
        }, Image);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(item.title);
            Text.fontSize(12);
            Text.margin({ top: '6vp' });
        }, Text);
        Text.pop();
        Column.pop();
    }
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Stack.create();
            Stack.width('100%');
            Stack.height('100%');
        }, Stack);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.width('100%');
            Column.height('100%');
            Column.backgroundColor('#fefefe');
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 顶部横幅（对标原始主页：25% 高、浅蓝紫底、深蓝问候语位于左下）
            Column.create();
            // 顶部横幅（对标原始主页：25% 高、浅蓝紫底、深蓝问候语位于左下）
            Column.height('25%');
            // 顶部横幅（对标原始主页：25% 高、浅蓝紫底、深蓝问候语位于左下）
            Column.backgroundColor('#f7f7ff');
            // 顶部横幅（对标原始主页：25% 高、浅蓝紫底、深蓝问候语位于左下）
            Column.width('100%');
            // 顶部横幅（对标原始主页：25% 高、浅蓝紫底、深蓝问候语位于左下）
            Column.expandSafeArea([SafeAreaType.SYSTEM], [SafeAreaEdge.TOP]);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.alignItems(HorizontalAlign.Start);
            Column.padding({ left: 24, top: this.statusBarHeight, bottom: 12 });
            Column.position({ x: 0, y: '100%' });
            Column.translate({ y: '-100%' });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.greeting + ' 今天如何');
            Text.fontSize(22);
            Text.fontColor(this.accentColor);
            Text.fontWeight(FontWeight.Medium);
        }, Text);
        Text.pop();
        Column.pop();
        // 顶部横幅（对标原始主页：25% 高、浅蓝紫底、深蓝问候语位于左下）
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            // 游客模式提示条
            if (this.isGuest) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create();
                        Row.width('100%');
                        Row.padding({ left: 16, right: 16, top: 8, bottom: 8 });
                        Row.backgroundColor('#FFF4CC');
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('游客模式下校园数据功能不可用，登录后解锁全部功能');
                        Text.fontSize(12);
                        Text.fontColor(this.accentColor);
                        Text.layoutWeight(1);
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Button.createWithLabel('去登录');
                        Button.height(28);
                        Button.fontSize(12);
                        Button.backgroundColor('#3f5f90');
                        Button.fontColor('#ffffff');
                        Button.onClick(() => {
                            router.replaceUrl({ url: 'pages/Login' });
                        });
                    }, Button);
                    Button.pop();
                    Row.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Refresh.create({ refreshing: this.refreshing });
            Refresh.width('100%');
            Refresh.layoutWeight(1);
            Refresh.onRefreshing(() => {
                this.loadData();
            });
        }, Refresh);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Scroll.create();
            Scroll.width('100%');
            Scroll.layoutWeight(1);
            Scroll.scrollBar(BarState.Off);
            Scroll.edgeEffect(EdgeEffect.Spring, { alwaysEnabled: true });
        }, Scroll);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.width('100%');
            Column.alignItems(HorizontalAlign.Center);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 课程表卡片（对标 Flutter ClassTableCard）
            Column.create();
            // 课程表卡片（对标 Flutter ClassTableCard）
            Column.width('90%');
            // 课程表卡片（对标 Flutter ClassTableCard）
            Column.backgroundColor('#f7f7ff');
            // 课程表卡片（对标 Flutter ClassTableCard）
            Column.borderRadius(8);
            // 课程表卡片（对标 Flutter ClassTableCard）
            Column.margin({ top: 16, bottom: 4 });
            // 课程表卡片（对标 Flutter ClassTableCard）
            Column.onClick(() => {
                router.pushUrl({ url: 'pages/Classtable' });
            });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.width('100%');
            Row.padding({ top: 12, bottom: 10 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Image.create({ "id": 16777349, "type": 20000, params: [], "bundleName": "com.lqsy.xdyou", "moduleName": "entry" });
            Image.width(32);
            Image.height(32);
            Image.margin({ left: 16, right: 14 });
            Image.fillColor(this.accentColor);
        }, Image);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.alignItems(HorizontalAlign.Start);
            Column.layoutWeight(1);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.isGuest ? '登录后查看今日课程' :
                (this.todayClasses.length > 0 ? '今日还有 ' + this.todayClasses.length.toString() + ' 个日程' :
                    (this.classLoaded ? '今日安排完成' : '请稍候，正在获取课程信息')));
            Text.fontSize(20);
            Text.fontColor('#182431');
            Text.fontWeight(FontWeight.Medium);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.todayDateText() + ' ' + this.weekInfoText());
            Text.fontSize(14);
            Text.fontColor('#182431');
            Text.margin({ top: 2 });
        }, Text);
        Text.pop();
        Column.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 今日课程条目
            ForEach.create();
            const forEachItemGenFunction = (_item, index: number) => {
                const course = _item;
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Row.create();
                    Row.width('100%');
                    Row.padding({ top: 5, bottom: 5 });
                    Row.backgroundColor('#' + '20' + HOME_COURSE_COLORS[index % HOME_COURSE_COLORS.length]);
                    Row.borderRadius(8);
                    Row.margin({ left: 12, right: 12, bottom: 6 });
                }, Row);
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Row.create();
                    Row.width(8);
                    Row.height(38);
                    Row.borderRadius(8);
                    Row.backgroundColor(HOME_COURSE_COLORS[index % HOME_COURSE_COLORS.length]);
                    Row.margin({ left: 16, right: 10 });
                }, Row);
                Row.pop();
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Column.create();
                    Column.alignItems(HorizontalAlign.Start);
                    Column.layoutWeight(1);
                }, Column);
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Text.create(course.kcm);
                    Text.fontSize(16);
                    Text.fontWeight(FontWeight.Medium);
                    Text.fontColor(HOME_COURSE_COLORS[index % HOME_COURSE_COLORS.length]);
                    Text.maxLines(1);
                    Text.textOverflow({ overflow: TextOverflow.Ellipsis });
                }, Text);
                Text.pop();
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Text.create(course.jasmc.length > 0 ? course.jasmc : '地点待定');
                    Text.fontSize(14);
                    Text.fontWeight(FontWeight.Medium);
                    Text.fontColor(HOME_COURSE_COLORS[index % HOME_COURSE_COLORS.length]);
                    Text.maxLines(1);
                    Text.textOverflow({ overflow: TextOverflow.Ellipsis });
                    Text.margin({ top: 2 });
                }, Text);
                Text.pop();
                Column.pop();
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Column.create();
                    Column.alignItems(HorizontalAlign.End);
                    Column.margin({ right: 16 });
                }, Column);
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Text.create(this.sectionClock(course.ksjc, false));
                    Text.fontSize(15);
                    Text.fontWeight(FontWeight.Medium);
                    Text.fontColor(HOME_COURSE_COLORS[index % HOME_COURSE_COLORS.length]);
                }, Text);
                Text.pop();
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Text.create(this.sectionClock(course.jsjc, true));
                    Text.fontSize(15);
                    Text.fontWeight(FontWeight.Medium);
                    Text.fontColor(HOME_COURSE_COLORS[index % HOME_COURSE_COLORS.length]);
                    Text.margin({ top: 2 });
                }, Text);
                Text.pop();
                Column.pop();
                Row.pop();
            };
            this.forEachUpdateFunction(elmtId, this.todayClasses, forEachItemGenFunction, (course: ClassItemModel, index: number) => course.kxh + '_' + index.toString(), true, true);
        }, ForEach);
        // 今日课程条目
        ForEach.pop();
        // 课程表卡片（对标 Flutter ClassTableCard）
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 四大功能列表
            List.create();
            // 四大功能列表
            List.width('90%');
            // 四大功能列表
            List.height('auto');
        }, List);
        {
            const itemCreation = (elmtId, isInitialRender) => {
                ViewStackProcessor.StartGetAccessRecordingFor(elmtId);
                ListItem.create(deepRenderFunction, true);
                if (!isInitialRender) {
                    ListItem.pop();
                }
                ViewStackProcessor.StopGetAccessRecording();
            };
            const itemCreation2 = (elmtId, isInitialRender) => {
                ListItem.create(deepRenderFunction, true);
            };
            const deepRenderFunction = (elmtId, isInitialRender) => {
                itemCreation(elmtId, isInitialRender);
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Row.create();
                    Row.backgroundColor('#f7f7ff');
                    Row.borderRadius(8);
                    Row.margin({ top: 4, bottom: 4 });
                }, Row);
                this.fourFunction.bind(this)(new HomeFunctionItem('用电查询', this.elecRemain === '—' ? '—' : '剩余 ' + this.elecRemain + ' kWh', { "id": 16777354, "type": 20000, params: [], "bundleName": "com.lqsy.xdyou", "moduleName": "entry" }, 'pages/Electricity'));
                Row.pop();
                ListItem.pop();
            };
            this.observeComponentCreation2(itemCreation2, ListItem);
            ListItem.pop();
        }
        {
            const itemCreation = (elmtId, isInitialRender) => {
                ViewStackProcessor.StartGetAccessRecordingFor(elmtId);
                ListItem.create(deepRenderFunction, true);
                if (!isInitialRender) {
                    ListItem.pop();
                }
                ViewStackProcessor.StopGetAccessRecording();
            };
            const itemCreation2 = (elmtId, isInitialRender) => {
                ListItem.create(deepRenderFunction, true);
            };
            const deepRenderFunction = (elmtId, isInitialRender) => {
                itemCreation(elmtId, isInitialRender);
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Row.create();
                    Row.backgroundColor('#f7f7ff');
                    Row.borderRadius(8);
                    Row.margin({ top: 4, bottom: 4 });
                }, Row);
                this.fourFunction.bind(this)(new HomeFunctionItem('网络用量', this.netUsed === '—' ? '—' : '已使用流量：' + this.netUsed, { "id": 16777364, "type": 20000, params: [], "bundleName": "com.lqsy.xdyou", "moduleName": "entry" }, 'pages/SchoolNet'));
                Row.pop();
                ListItem.pop();
            };
            this.observeComponentCreation2(itemCreation2, ListItem);
            ListItem.pop();
        }
        {
            const itemCreation = (elmtId, isInitialRender) => {
                ViewStackProcessor.StartGetAccessRecordingFor(elmtId);
                ListItem.create(deepRenderFunction, true);
                if (!isInitialRender) {
                    ListItem.pop();
                }
                ViewStackProcessor.StopGetAccessRecording();
            };
            const itemCreation2 = (elmtId, isInitialRender) => {
                ListItem.create(deepRenderFunction, true);
            };
            const deepRenderFunction = (elmtId, isInitialRender) => {
                itemCreation(elmtId, isInitialRender);
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Row.create();
                    Row.backgroundColor('#f7f7ff');
                    Row.borderRadius(8);
                    Row.margin({ top: 4, bottom: 4 });
                }, Row);
                this.fourFunction.bind(this)(new HomeFunctionItem('图书借阅', this.libBorrow === '—' ? '—' : '借书 ' + this.libBorrow + ' 本', { "id": 16777347, "type": 20000, params: [], "bundleName": "com.lqsy.xdyou", "moduleName": "entry" }, 'pages/Library'));
                Row.pop();
                ListItem.pop();
            };
            this.observeComponentCreation2(itemCreation2, ListItem);
            ListItem.pop();
        }
        {
            const itemCreation = (elmtId, isInitialRender) => {
                ViewStackProcessor.StartGetAccessRecordingFor(elmtId);
                ListItem.create(deepRenderFunction, true);
                if (!isInitialRender) {
                    ListItem.pop();
                }
                ViewStackProcessor.StopGetAccessRecording();
            };
            const itemCreation2 = (elmtId, isInitialRender) => {
                ListItem.create(deepRenderFunction, true);
            };
            const deepRenderFunction = (elmtId, isInitialRender) => {
                itemCreation(elmtId, isInitialRender);
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Row.create();
                    Row.backgroundColor('#f7f7ff');
                    Row.borderRadius(8);
                    Row.margin({ top: 4, bottom: 4 });
                }, Row);
                this.fourFunction.bind(this)(new HomeFunctionItem('校园卡', this.cardBalance === '—' ? '—' : '余额 ¥' + this.cardBalance, { "id": 16777348, "type": 20000, params: [], "bundleName": "com.lqsy.xdyou", "moduleName": "entry" }, 'pages/SchoolCard'), true);
                Row.pop();
                ListItem.pop();
            };
            this.observeComponentCreation2(itemCreation2, ListItem);
            ListItem.pop();
        }
        // 四大功能列表
        List.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 小功能宫格
            Grid.create();
            // 小功能宫格
            Grid.width('90%');
            // 小功能宫格
            Grid.height(172);
            // 小功能宫格
            Grid.columnsTemplate('1fr 1fr 1fr 1fr');
            // 小功能宫格
            Grid.rowsTemplate('1fr 1fr');
            // 小功能宫格
            Grid.columnsGap(8);
            // 小功能宫格
            Grid.rowsGap(8);
            // 小功能宫格
            Grid.padding({ top: 12 });
        }, Grid);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            ForEach.create();
            const forEachItemGenFunction = _item => {
                const item = _item;
                {
                    const itemCreation2 = (elmtId, isInitialRender) => {
                        GridItem.create(() => { }, false);
                        GridItem.backgroundColor('#f7f7ff');
                        GridItem.borderRadius(8);
                    };
                    const observedDeepRender = () => {
                        this.observeComponentCreation2(itemCreation2, GridItem);
                        this.smallCell.bind(this)(item);
                        GridItem.pop();
                    };
                    observedDeepRender();
                }
            };
            this.forEachUpdateFunction(elmtId, this.smallFunctions, forEachItemGenFunction, (item: SmallFunctionItem) => item.route, false, false);
        }, ForEach);
        ForEach.pop();
        // 小功能宫格
        Grid.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 检查更新（底部）
            Row.create();
            // 检查更新（底部）
            Row.width('90%');
            // 检查更新（底部）
            Row.padding({ top: 8, bottom: 8, left: 8, right: 8 });
            // 检查更新（底部）
            Row.onClick(() => {
                this.checkUpdate();
            });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('检查更新');
            Text.fontSize(13);
            Text.fontColor(this.accentColor);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Blank.create();
        }, Blank);
        Blank.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('版本 ' + this.versionText);
            Text.fontSize(12);
            Text.fontColor('#667085');
        }, Text);
        Text.pop();
        // 检查更新（底部）
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Blank.create();
            Blank.height(20);
        }, Blank);
        Blank.pop();
        Column.pop();
        Scroll.pop();
        Refresh.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.showQrDialog) {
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
                            this.showQrDialog = false;
                        });
                    }, Column);
                    Column.pop();
                    this.qrDialog.bind(this)();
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
}
