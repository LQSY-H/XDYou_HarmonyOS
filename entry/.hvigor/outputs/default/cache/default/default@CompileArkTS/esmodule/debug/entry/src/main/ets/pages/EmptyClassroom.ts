if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface EmptyClassroom_Params {
    buildings?: BuildingInfo[];
    chosenBuilding?: string;
    chosenBuildingName?: string;
    date?: Date;
    searchText?: string;
    rooms?: EmptyClassroomItem[];
    loading?: boolean;
    errorText?: string;
    showBuildingDialog?: boolean;
    showDateDialog?: boolean;
    calYear?: number;
    calMonth?: number;
    calPending?: Date;
    buildingScroller?: Scroller;
}
import router from "@ohos:router";
import { EmptyClassroomService } from "@normalized:N&&&entry/src/main/ets/services/EmptyClassroomService&";
import type { BuildingInfo, EmptyClassroomItem } from '../services/Models';
import { PreferenceUtil } from "@normalized:N&&&entry/src/main/ets/common/database/PreferenceUtil&";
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
class EmptyClassroom extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__buildings = new ObservedPropertyObjectPU([], this, "buildings");
        this.__chosenBuilding = new ObservedPropertySimplePU('', this, "chosenBuilding");
        this.__chosenBuildingName = new ObservedPropertySimplePU('', this, "chosenBuildingName");
        this.__date = new ObservedPropertyObjectPU(new Date(), this, "date");
        this.__searchText = new ObservedPropertySimplePU('', this, "searchText");
        this.__rooms = new ObservedPropertyObjectPU([], this, "rooms");
        this.__loading = new ObservedPropertySimplePU(true, this, "loading");
        this.__errorText = new ObservedPropertySimplePU('', this, "errorText");
        this.__showBuildingDialog = new ObservedPropertySimplePU(false, this, "showBuildingDialog");
        this.__showDateDialog = new ObservedPropertySimplePU(false, this, "showDateDialog");
        this.__calYear = new ObservedPropertySimplePU(new Date().getFullYear(), this, "calYear");
        this.__calMonth = new ObservedPropertySimplePU(new Date().getMonth(), this, "calMonth");
        this.__calPending = new ObservedPropertyObjectPU(new Date(), this, "calPending");
        this.buildingScroller = new Scroller();
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: EmptyClassroom_Params) {
        if (params.buildings !== undefined) {
            this.buildings = params.buildings;
        }
        if (params.chosenBuilding !== undefined) {
            this.chosenBuilding = params.chosenBuilding;
        }
        if (params.chosenBuildingName !== undefined) {
            this.chosenBuildingName = params.chosenBuildingName;
        }
        if (params.date !== undefined) {
            this.date = params.date;
        }
        if (params.searchText !== undefined) {
            this.searchText = params.searchText;
        }
        if (params.rooms !== undefined) {
            this.rooms = params.rooms;
        }
        if (params.loading !== undefined) {
            this.loading = params.loading;
        }
        if (params.errorText !== undefined) {
            this.errorText = params.errorText;
        }
        if (params.showBuildingDialog !== undefined) {
            this.showBuildingDialog = params.showBuildingDialog;
        }
        if (params.showDateDialog !== undefined) {
            this.showDateDialog = params.showDateDialog;
        }
        if (params.calYear !== undefined) {
            this.calYear = params.calYear;
        }
        if (params.calMonth !== undefined) {
            this.calMonth = params.calMonth;
        }
        if (params.calPending !== undefined) {
            this.calPending = params.calPending;
        }
        if (params.buildingScroller !== undefined) {
            this.buildingScroller = params.buildingScroller;
        }
    }
    updateStateVars(params: EmptyClassroom_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__buildings.purgeDependencyOnElmtId(rmElmtId);
        this.__chosenBuilding.purgeDependencyOnElmtId(rmElmtId);
        this.__chosenBuildingName.purgeDependencyOnElmtId(rmElmtId);
        this.__date.purgeDependencyOnElmtId(rmElmtId);
        this.__searchText.purgeDependencyOnElmtId(rmElmtId);
        this.__rooms.purgeDependencyOnElmtId(rmElmtId);
        this.__loading.purgeDependencyOnElmtId(rmElmtId);
        this.__errorText.purgeDependencyOnElmtId(rmElmtId);
        this.__showBuildingDialog.purgeDependencyOnElmtId(rmElmtId);
        this.__showDateDialog.purgeDependencyOnElmtId(rmElmtId);
        this.__calYear.purgeDependencyOnElmtId(rmElmtId);
        this.__calMonth.purgeDependencyOnElmtId(rmElmtId);
        this.__calPending.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__buildings.aboutToBeDeleted();
        this.__chosenBuilding.aboutToBeDeleted();
        this.__chosenBuildingName.aboutToBeDeleted();
        this.__date.aboutToBeDeleted();
        this.__searchText.aboutToBeDeleted();
        this.__rooms.aboutToBeDeleted();
        this.__loading.aboutToBeDeleted();
        this.__errorText.aboutToBeDeleted();
        this.__showBuildingDialog.aboutToBeDeleted();
        this.__showDateDialog.aboutToBeDeleted();
        this.__calYear.aboutToBeDeleted();
        this.__calMonth.aboutToBeDeleted();
        this.__calPending.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __buildings: ObservedPropertyObjectPU<BuildingInfo[]>;
    get buildings() {
        return this.__buildings.get();
    }
    set buildings(newValue: BuildingInfo[]) {
        this.__buildings.set(newValue);
    }
    private __chosenBuilding: ObservedPropertySimplePU<string>;
    get chosenBuilding() {
        return this.__chosenBuilding.get();
    }
    set chosenBuilding(newValue: string) {
        this.__chosenBuilding.set(newValue);
    }
    private __chosenBuildingName: ObservedPropertySimplePU<string>;
    get chosenBuildingName() {
        return this.__chosenBuildingName.get();
    }
    set chosenBuildingName(newValue: string) {
        this.__chosenBuildingName.set(newValue);
    }
    private __date: ObservedPropertyObjectPU<Date>;
    get date() {
        return this.__date.get();
    }
    set date(newValue: Date) {
        this.__date.set(newValue);
    }
    private __searchText: ObservedPropertySimplePU<string>;
    get searchText() {
        return this.__searchText.get();
    }
    set searchText(newValue: string) {
        this.__searchText.set(newValue);
    }
    private __rooms: ObservedPropertyObjectPU<EmptyClassroomItem[]>;
    get rooms() {
        return this.__rooms.get();
    }
    set rooms(newValue: EmptyClassroomItem[]) {
        this.__rooms.set(newValue);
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
    private __showBuildingDialog: ObservedPropertySimplePU<boolean>;
    get showBuildingDialog() {
        return this.__showBuildingDialog.get();
    }
    set showBuildingDialog(newValue: boolean) {
        this.__showBuildingDialog.set(newValue);
    }
    private __showDateDialog: ObservedPropertySimplePU<boolean>;
    get showDateDialog() {
        return this.__showDateDialog.get();
    }
    set showDateDialog(newValue: boolean) {
        this.__showDateDialog.set(newValue);
    }
    // 日历状态
    private __calYear: ObservedPropertySimplePU<number>;
    get calYear() {
        return this.__calYear.get();
    }
    set calYear(newValue: number) {
        this.__calYear.set(newValue);
    }
    private __calMonth: ObservedPropertySimplePU<number>;
    get calMonth() {
        return this.__calMonth.get();
    }
    set calMonth(newValue: number) {
        this.__calMonth.set(newValue);
    }
    private __calPending: ObservedPropertyObjectPU<Date>;
    get calPending() {
        return this.__calPending.get();
    }
    set calPending(newValue: Date) {
        this.__calPending.set(newValue);
    }
    private buildingScroller: Scroller;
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
        }
        catch (e) {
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
        }
        catch (e) {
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
            }
            catch (e) {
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
    secIcon(occupied: boolean, num: number, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Stack.create({ alignContent: Alignment.Center });
            Stack.width(20);
            Stack.height(20);
        }, Stack);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.width(20);
            Column.height(20);
            Column.backgroundColor(occupied ? PRIMARY : '#00000000');
            Column.borderRadius(6);
            Column.border({ width: 1, color: PRIMARY });
        }, Column);
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(num.toString());
            Text.fontSize(14);
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor(occupied ? '#ffffff' : PRIMARY);
        }, Text);
        Text.pop();
        Stack.pop();
    }
    legendIcon(occupied: boolean, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.width(20);
            Column.height(20);
            Column.backgroundColor(occupied ? PRIMARY : '#00000000');
            Column.borderRadius(6);
            Column.border({ width: 1, color: PRIMARY });
        }, Column);
        Column.pop();
    }
    roomRow(item: EmptyClassroomItem, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.width('100%');
            Row.padding({ top: 6, bottom: 6, left: 4, right: 4 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(item.name);
            Text.fontSize(14);
            Text.fontColor(TEXT_DARK);
            Text.textAlign(TextAlign.Center);
            Text.maxLines(2);
            Text.textOverflow({ overflow: TextOverflow.Ellipsis });
            Text.layoutWeight(3);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create({ space: 4 });
            Row.layoutWeight(4);
            Row.justifyContent(FlexAlign.Center);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            ForEach.create();
            const forEachItemGenFunction = _item => {
                const i = _item;
                this.secIcon.bind(this)(item.isUsed[i - 1], i);
            };
            this.forEachUpdateFunction(elmtId, range(4), forEachItemGenFunction, (i: number) => 'a' + i.toString(), false, false);
        }, ForEach);
        ForEach.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create({ space: 4 });
            Row.layoutWeight(4);
            Row.justifyContent(FlexAlign.Center);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            ForEach.create();
            const forEachItemGenFunction = _item => {
                const i = _item;
                this.secIcon.bind(this)(item.isUsed[i + 3], i + 4);
            };
            this.forEachUpdateFunction(elmtId, range(4), forEachItemGenFunction, (i: number) => 'b' + i.toString(), false, false);
        }, ForEach);
        ForEach.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create({ space: 4 });
            Row.layoutWeight(3);
            Row.justifyContent(FlexAlign.Center);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            ForEach.create();
            const forEachItemGenFunction = _item => {
                const i = _item;
                this.secIcon.bind(this)(item.isUsed[i + 7], i + 8);
            };
            this.forEachUpdateFunction(elmtId, range(3), forEachItemGenFunction, (i: number) => 'c' + i.toString(), false, false);
        }, ForEach);
        ForEach.pop();
        Row.pop();
        Row.pop();
    }
    buildingDialog(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            List.create({ space: 0, scroller: this.buildingScroller });
            List.width('88%');
            List.height(DIALOG_LIST_H);
            List.scrollBar(BarState.Off);
            List.backgroundColor('#ffffff');
            List.borderRadius(16);
            List.constraintSize({ maxWidth: 460 });
        }, List);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            ForEach.create();
            const forEachItemGenFunction = _item => {
                const b = _item;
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
                            Row.width('100%');
                            Row.height(ITEM_H);
                            Row.padding({ left: 20, right: 20 });
                            Row.onClick(() => {
                                this.chooseBuilding(b);
                            });
                        }, Row);
                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                            Text.create(b.name);
                            Text.fontSize(15);
                            Text.fontColor(TEXT_DARK);
                            Text.layoutWeight(1);
                        }, Text);
                        Text.pop();
                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                            If.create();
                            if (b.code === this.chosenBuilding) {
                                this.ifElseBranchUpdateFunction(0, () => {
                                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                                        Circle.create();
                                        Circle.width(18);
                                        Circle.height(18);
                                        Circle.fill(PRIMARY);
                                    }, Circle);
                                });
                            }
                            else {
                                this.ifElseBranchUpdateFunction(1, () => {
                                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                                        Circle.create();
                                        Circle.width(18);
                                        Circle.height(18);
                                        Circle.fill('#ffffff');
                                        Circle.stroke(PRIMARY);
                                        Circle.strokeWidth(2);
                                    }, Circle);
                                });
                            }
                        }, If);
                        If.pop();
                        Row.pop();
                        ListItem.pop();
                    };
                    this.observeComponentCreation2(itemCreation2, ListItem);
                    ListItem.pop();
                }
            };
            this.forEachUpdateFunction(elmtId, this.buildings, forEachItemGenFunction, (b: BuildingInfo) => b.code, false, false);
        }, ForEach);
        ForEach.pop();
        List.pop();
    }
    dateDialog(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.width('92%');
            Column.constraintSize({ maxWidth: 325 });
            Column.height(400);
            Column.padding({ left: 8, right: 8, top: 8, bottom: 4 });
            Column.backgroundColor('#ffffff');
            Column.borderRadius(16);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 月份切换
            Row.create();
            // 月份切换
            Row.width('100%');
            // 月份切换
            Row.height(48);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('‹');
            Text.fontSize(22);
            Text.fontColor(PRIMARY);
            Text.padding({ left: 12, right: 12 });
            Text.onClick(() => {
                this.prevMonth();
            });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.calYear.toString() + '年' + (this.calMonth + 1).toString() + '月');
            Text.fontSize(16);
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor(TEXT_DARK);
            Text.layoutWeight(1);
            Text.textAlign(TextAlign.Center);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('›');
            Text.fontSize(22);
            Text.fontColor(PRIMARY);
            Text.padding({ left: 12, right: 12 });
            Text.onClick(() => {
                this.nextMonth();
            });
        }, Text);
        Text.pop();
        // 月份切换
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 星期表头
            Row.create();
            // 星期表头
            Row.width('100%');
            // 星期表头
            Row.height(28);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            ForEach.create();
            const forEachItemGenFunction = _item => {
                const w = _item;
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Text.create(w);
                    Text.fontSize(13);
                    Text.fontColor('#8A8F99');
                    Text.layoutWeight(1);
                    Text.textAlign(TextAlign.Center);
                }, Text);
                Text.pop();
            };
            this.forEachUpdateFunction(elmtId, WEEK_LABELS, forEachItemGenFunction, (w: string) => w, false, false);
        }, ForEach);
        ForEach.pop();
        // 星期表头
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 日期网格（周一为一列，对齐 Flutter 日历）
            Grid.create();
            // 日期网格（周一为一列，对齐 Flutter 日历）
            Grid.columnsTemplate('1fr 1fr 1fr 1fr 1fr 1fr 1fr');
            // 日期网格（周一为一列，对齐 Flutter 日历）
            Grid.rowsTemplate('1fr 1fr 1fr 1fr 1fr 1fr');
            // 日期网格（周一为一列，对齐 Flutter 日历）
            Grid.width('100%');
            // 日期网格（周一为一列，对齐 Flutter 日历）
            Grid.layoutWeight(1);
            // 日期网格（周一为一列，对齐 Flutter 日历）
            Grid.scrollBar(BarState.Off);
        }, Grid);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            ForEach.create();
            const forEachItemGenFunction = (_item, idx: number) => {
                const day = _item;
                {
                    const itemCreation2 = (elmtId, isInitialRender) => {
                        GridItem.create(() => { }, false);
                    };
                    const observedDeepRender = () => {
                        this.observeComponentCreation2(itemCreation2, GridItem);
                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                            If.create();
                            if (day > 0) {
                                this.ifElseBranchUpdateFunction(0, () => {
                                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                                        Column.create();
                                        Column.width('100%');
                                        Column.height('100%');
                                        Column.justifyContent(FlexAlign.Center);
                                    }, Column);
                                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                                        Column.create();
                                        Column.width(34);
                                        Column.height(34);
                                        Column.borderRadius(17);
                                        Column.backgroundColor(this.isSelected(this.calYear, this.calMonth, day)
                                            ? PRIMARY : '#00000000');
                                        Column.border({
                                            width: (!this.isSelected(this.calYear, this.calMonth, day)
                                                && this.isToday(this.calYear, this.calMonth, day)) ? 1 : 0,
                                            color: PRIMARY
                                        });
                                        Column.justifyContent(FlexAlign.Center);
                                        Column.alignItems(HorizontalAlign.Center);
                                        Column.onClick(() => {
                                            this.pickDay(day);
                                        });
                                    }, Column);
                                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                                        Text.create(day.toString());
                                        Text.fontSize(15);
                                        Text.fontColor(this.calTextColor(day));
                                        Text.fontWeight(this.isSelected(this.calYear, this.calMonth, day)
                                            ? FontWeight.Bold : FontWeight.Normal);
                                    }, Text);
                                    Text.pop();
                                    Column.pop();
                                    Column.pop();
                                });
                            }
                            else {
                                this.ifElseBranchUpdateFunction(1, () => {
                                });
                            }
                        }, If);
                        If.pop();
                        GridItem.pop();
                    };
                    observedDeepRender();
                }
            };
            this.forEachUpdateFunction(elmtId, this.calendarCells(), forEachItemGenFunction, (day: number, idx: number) => 'd' + idx.toString(), true, true);
        }, ForEach);
        ForEach.pop();
        // 日期网格（周一为一列，对齐 Flutter 日历）
        Grid.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 操作按钮
            Row.create();
            // 操作按钮
            Row.width('100%');
            // 操作按钮
            Row.height(48);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Blank.create();
        }, Blank);
        Blank.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('取消');
            Text.fontSize(15);
            Text.fontColor(PRIMARY);
            Text.padding({ left: 16, right: 16, top: 8, bottom: 8 });
            Text.onClick(() => {
                this.showDateDialog = false;
            });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('确定');
            Text.fontSize(15);
            Text.fontColor(PRIMARY);
            Text.fontWeight(FontWeight.Bold);
            Text.padding({ left: 16, right: 16, top: 8, bottom: 8 });
            Text.onClick(() => {
                this.confirmDate();
            });
        }, Text);
        Text.pop();
        // 操作按钮
        Row.pop();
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
            Column.backgroundColor(PAGE_BG);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 顶部导航
            Row.create();
            // 顶部导航
            Row.width('100%');
            // 顶部导航
            Row.height(48);
            // 顶部导航
            Row.padding({ left: 14, right: 14 });
            // 顶部导航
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
            Text.create('空闲教室');
            Text.fontSize(17);
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor(TEXT_DARK);
            Text.margin({ left: 12 });
        }, Text);
        Text.pop();
        // 顶部导航
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 搜索 / 日期+教学楼 / 图例（maxWidth 480 居中，对齐 Flutter）
            Column.create();
            // 搜索 / 日期+教学楼 / 图例（maxWidth 480 居中，对齐 Flutter）
            Column.width('100%');
            // 搜索 / 日期+教学楼 / 图例（maxWidth 480 居中，对齐 Flutter）
            Column.constraintSize({ maxWidth: 480 });
            // 搜索 / 日期+教学楼 / 图例（maxWidth 480 居中，对齐 Flutter）
            Column.alignSelf(ItemAlign.Center);
            // 搜索 / 日期+教学楼 / 图例（maxWidth 480 居中，对齐 Flutter）
            Column.padding({ left: 14, right: 14, top: 8, bottom: 12 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.width('100%');
            Row.height(44);
            Row.backgroundColor('#ffffff');
            Row.borderRadius(10);
            Row.border({ width: 1, color: BORDER_COLOR });
            Row.margin({ bottom: 8 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Image.create({ "id": 16777378, "type": 20000, params: [], "bundleName": "com.lqsy.xdyou", "moduleName": "entry" });
            Image.width(18);
            Image.height(18);
            Image.objectFit(ImageFit.Contain);
            Image.margin({ left: 10, right: 6 });
        }, Image);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            TextInput.create({ placeholder: '教室名称或者教室代码', text: this.searchText });
            TextInput.fontSize(14);
            TextInput.height(44);
            TextInput.layoutWeight(1);
            TextInput.backgroundColor('#00000000');
            TextInput.onChange((v: string) => {
                this.searchText = v;
            });
        }, TextInput);
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.width('100%');
            Row.margin({ bottom: 8 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel('日期 ' + this.dateStr(ObservedObject.GetRawObject(this.date)));
            Button.height(40);
            Button.fontSize(14);
            Button.backgroundColor(PRIMARY);
            Button.fontColor('#ffffff');
            Button.layoutWeight(1);
            Button.onClick(() => {
                this.openDateDialog();
            });
        }, Button);
        Button.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel('教学楼 ' + this.chosenBuildingName);
            Button.height(40);
            Button.fontSize(14);
            Button.backgroundColor(PRIMARY);
            Button.fontColor('#ffffff');
            Button.layoutWeight(1);
            Button.margin({ left: 8 });
            Button.onClick(() => {
                this.openBuildingDialog();
            });
        }, Button);
        Button.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.width('100%');
            Row.justifyContent(FlexAlign.Center);
        }, Row);
        this.legendIcon.bind(this)(true);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('占用');
            Text.fontSize(13);
            Text.fontColor(TEXT_DARK);
            Text.margin({ left: 4, right: 12 });
        }, Text);
        Text.pop();
        this.legendIcon.bind(this)(false);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('空闲');
            Text.fontSize(13);
            Text.fontColor(TEXT_DARK);
            Text.margin({ left: 4 });
        }, Text);
        Text.pop();
        Row.pop();
        // 搜索 / 日期+教学楼 / 图例（maxWidth 480 居中，对齐 Flutter）
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            // 主体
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
                        LoadingProgress.width(32);
                        LoadingProgress.height(32);
                        LoadingProgress.color(PRIMARY);
                    }, LoadingProgress);
                    Column.pop();
                });
            }
            else if (this.errorText.length > 0) {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.width('100%');
                        Column.layoutWeight(1);
                        Column.justifyContent(FlexAlign.Center);
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('Ouch! 发生错误啦');
                        Text.fontSize(16);
                        Text.fontColor(TEXT_DARK);
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(this.errorText);
                        Text.fontSize(13);
                        Text.fontColor('#667085');
                        Text.margin({ top: 8 });
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Button.createWithLabel('点我刷新');
                        Button.fontSize(14);
                        Button.height(40);
                        Button.backgroundColor(PRIMARY);
                        Button.fontColor('#ffffff');
                        Button.margin({ top: 14 });
                        Button.onClick(() => {
                            this.loadBuildings();
                        });
                    }, Button);
                    Button.pop();
                    Column.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(2, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        List.create({ space: 12 });
                        List.width('100%');
                        List.constraintSize({ maxWidth: 600 });
                        List.alignSelf(ItemAlign.Center);
                        List.layoutWeight(1);
                        List.scrollBar(BarState.Off);
                        List.padding({ left: 4, right: 4, top: 8, bottom: 8 });
                    }, List);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        ForEach.create();
                        const forEachItemGenFunction = _item => {
                            const item = _item;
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
                                    this.roomRow.bind(this)(item);
                                    ListItem.pop();
                                };
                                this.observeComponentCreation2(itemCreation2, ListItem);
                                ListItem.pop();
                            }
                        };
                        this.forEachUpdateFunction(elmtId, this.filtered(), forEachItemGenFunction, (item: EmptyClassroomItem) => item.buildingCode + item.name, false, false);
                    }, ForEach);
                    ForEach.pop();
                    List.pop();
                });
            }
        }, If);
        If.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.showBuildingDialog) {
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
                            this.showBuildingDialog = false;
                        });
                    }, Column);
                    Column.pop();
                    this.buildingDialog.bind(this)();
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
            if (this.showDateDialog) {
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
                            this.showDateDialog = false;
                        });
                    }, Column);
                    Column.pop();
                    this.dateDialog.bind(this)();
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
        return "EmptyClassroom";
    }
}
registerNamedRoute(() => new EmptyClassroom(undefined, {}), "", { bundleName: "com.lqsy.xdyou", moduleName: "entry", pagePath: "pages/EmptyClassroom", pageFullPath: "entry/src/main/ets/pages/EmptyClassroom", integratedHsp: "false", moduleType: "followWithHap" });
