if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface Score_Params {
    all?: ScoreItemModel[];
    toShow?: ScoreItemModel[];
    semesters?: string[];
    statuses?: string[];
    searchText?: string;
    chosenSemester?: string;
    chosenStatus?: string;
    loading?: boolean;
    errorText?: string;
    showSemesterDialog?: boolean;
    showTypeDialog?: boolean;
    showDetail?: boolean;
    detailList?: ComposeDetail[];
}
import router from "@ohos:router";
import { PreferenceUtil } from "@normalized:N&&&entry/src/main/ets/common/database/PreferenceUtil&";
import { ScoreService } from "@normalized:N&&&entry/src/main/ets/services/ScoreService&";
import type { ScoreItemModel, ComposeDetail } from '../services/Models';
import { ToastUtil } from "@normalized:N&&&entry/src/main/ets/common/utils/ToastUtil&";
class Score extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__all = new ObservedPropertyObjectPU([], this, "all");
        this.__toShow = new ObservedPropertyObjectPU([], this, "toShow");
        this.__semesters = new ObservedPropertyObjectPU([], this, "semesters");
        this.__statuses = new ObservedPropertyObjectPU([], this, "statuses");
        this.__searchText = new ObservedPropertySimplePU('', this, "searchText");
        this.__chosenSemester = new ObservedPropertySimplePU('', this, "chosenSemester");
        this.__chosenStatus = new ObservedPropertySimplePU('', this, "chosenStatus");
        this.__loading = new ObservedPropertySimplePU(true, this, "loading");
        this.__errorText = new ObservedPropertySimplePU('', this, "errorText");
        this.__showSemesterDialog = new ObservedPropertySimplePU(false, this, "showSemesterDialog");
        this.__showTypeDialog = new ObservedPropertySimplePU(false, this, "showTypeDialog");
        this.__showDetail = new ObservedPropertySimplePU(false, this, "showDetail");
        this.__detailList = new ObservedPropertyObjectPU([], this, "detailList");
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: Score_Params) {
        if (params.all !== undefined) {
            this.all = params.all;
        }
        if (params.toShow !== undefined) {
            this.toShow = params.toShow;
        }
        if (params.semesters !== undefined) {
            this.semesters = params.semesters;
        }
        if (params.statuses !== undefined) {
            this.statuses = params.statuses;
        }
        if (params.searchText !== undefined) {
            this.searchText = params.searchText;
        }
        if (params.chosenSemester !== undefined) {
            this.chosenSemester = params.chosenSemester;
        }
        if (params.chosenStatus !== undefined) {
            this.chosenStatus = params.chosenStatus;
        }
        if (params.loading !== undefined) {
            this.loading = params.loading;
        }
        if (params.errorText !== undefined) {
            this.errorText = params.errorText;
        }
        if (params.showSemesterDialog !== undefined) {
            this.showSemesterDialog = params.showSemesterDialog;
        }
        if (params.showTypeDialog !== undefined) {
            this.showTypeDialog = params.showTypeDialog;
        }
        if (params.showDetail !== undefined) {
            this.showDetail = params.showDetail;
        }
        if (params.detailList !== undefined) {
            this.detailList = params.detailList;
        }
    }
    updateStateVars(params: Score_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__all.purgeDependencyOnElmtId(rmElmtId);
        this.__toShow.purgeDependencyOnElmtId(rmElmtId);
        this.__semesters.purgeDependencyOnElmtId(rmElmtId);
        this.__statuses.purgeDependencyOnElmtId(rmElmtId);
        this.__searchText.purgeDependencyOnElmtId(rmElmtId);
        this.__chosenSemester.purgeDependencyOnElmtId(rmElmtId);
        this.__chosenStatus.purgeDependencyOnElmtId(rmElmtId);
        this.__loading.purgeDependencyOnElmtId(rmElmtId);
        this.__errorText.purgeDependencyOnElmtId(rmElmtId);
        this.__showSemesterDialog.purgeDependencyOnElmtId(rmElmtId);
        this.__showTypeDialog.purgeDependencyOnElmtId(rmElmtId);
        this.__showDetail.purgeDependencyOnElmtId(rmElmtId);
        this.__detailList.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__all.aboutToBeDeleted();
        this.__toShow.aboutToBeDeleted();
        this.__semesters.aboutToBeDeleted();
        this.__statuses.aboutToBeDeleted();
        this.__searchText.aboutToBeDeleted();
        this.__chosenSemester.aboutToBeDeleted();
        this.__chosenStatus.aboutToBeDeleted();
        this.__loading.aboutToBeDeleted();
        this.__errorText.aboutToBeDeleted();
        this.__showSemesterDialog.aboutToBeDeleted();
        this.__showTypeDialog.aboutToBeDeleted();
        this.__showDetail.aboutToBeDeleted();
        this.__detailList.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __all: ObservedPropertyObjectPU<ScoreItemModel[]>;
    get all() {
        return this.__all.get();
    }
    set all(newValue: ScoreItemModel[]) {
        this.__all.set(newValue);
    }
    private __toShow: ObservedPropertyObjectPU<ScoreItemModel[]>;
    get toShow() {
        return this.__toShow.get();
    }
    set toShow(newValue: ScoreItemModel[]) {
        this.__toShow.set(newValue);
    }
    private __semesters: ObservedPropertyObjectPU<string[]>;
    get semesters() {
        return this.__semesters.get();
    }
    set semesters(newValue: string[]) {
        this.__semesters.set(newValue);
    }
    private __statuses: ObservedPropertyObjectPU<string[]>;
    get statuses() {
        return this.__statuses.get();
    }
    set statuses(newValue: string[]) {
        this.__statuses.set(newValue);
    }
    private __searchText: ObservedPropertySimplePU<string>;
    get searchText() {
        return this.__searchText.get();
    }
    set searchText(newValue: string) {
        this.__searchText.set(newValue);
    }
    private __chosenSemester: ObservedPropertySimplePU<string>;
    get chosenSemester() {
        return this.__chosenSemester.get();
    }
    set chosenSemester(newValue: string) {
        this.__chosenSemester.set(newValue);
    }
    private __chosenStatus: ObservedPropertySimplePU<string>;
    get chosenStatus() {
        return this.__chosenStatus.get();
    }
    set chosenStatus(newValue: string) {
        this.__chosenStatus.set(newValue);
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
    private __showSemesterDialog: ObservedPropertySimplePU<boolean>;
    get showSemesterDialog() {
        return this.__showSemesterDialog.get();
    }
    set showSemesterDialog(newValue: boolean) {
        this.__showSemesterDialog.set(newValue);
    }
    private __showTypeDialog: ObservedPropertySimplePU<boolean>;
    get showTypeDialog() {
        return this.__showTypeDialog.get();
    }
    set showTypeDialog(newValue: boolean) {
        this.__showTypeDialog.set(newValue);
    }
    private __showDetail: ObservedPropertySimplePU<boolean>;
    get showDetail() {
        return this.__showDetail.get();
    }
    set showDetail(newValue: boolean) {
        this.__showDetail.set(newValue);
    }
    private __detailList: ObservedPropertyObjectPU<ComposeDetail[]>;
    get detailList() {
        return this.__detailList.get();
    }
    set detailList(newValue: ComposeDetail[]) {
        this.__detailList.set(newValue);
    }
    aboutToAppear(): void {
        this.loadData();
    }
    private async loadData(): Promise<void> {
        this.loading = true;
        this.errorText = '';
        try {
            const sid: string = PreferenceUtil.getString('ids_account');
            const body: string = await ScoreService.getInstance().getScores(sid);
            this.all = ScoreService.parseScores(body);
            // 学期列表（从数据中提取，保持原始顺序）
            const semSet: string[] = [];
            const typeSet: string[] = [];
            for (const it of this.all) {
                if (it.xnxqdm.length > 0 && semSet.indexOf(it.xnxqdm) < 0) {
                    semSet.push(it.xnxqdm);
                }
                if (it.xgxklbdmDisplay.length > 0 && typeSet.indexOf(it.xgxklbdmDisplay) < 0) {
                    typeSet.push(it.xgxklbdmDisplay);
                }
            }
            this.semesters = semSet;
            this.statuses = typeSet;
            this.applyFilter();
        }
        catch (e) {
            this.errorText = '加载失败，请检查网络或登录状态';
        }
        this.loading = false;
    }
    private applyFilter(): void {
        const kw: string = this.searchText.trim();
        const list: ScoreItemModel[] = [];
        for (const it of this.all) {
            if (this.chosenSemester.length > 0 && it.xnxqdm !== this.chosenSemester) {
                continue;
            }
            if (this.chosenStatus.length > 0 && it.xgxklbdmDisplay !== this.chosenStatus) {
                continue;
            }
            if (kw.length > 0 && it.xskcm.indexOf(kw) < 0) {
                continue;
            }
            list.push(it);
        }
        this.toShow = list;
    }
    private scoreStr(item: ScoreItemModel): string {
        const raw: string = item.zcj.trim();
        if (raw.length === 0) {
            return '暂无';
        }
        const n: number = parseFloat(raw);
        if (!isNaN(n)) {
            return Math.floor(n).toString();
        }
        return raw;
    }
    private gpaOf(item: ScoreItemModel): string {
        const raw: string = item.zcj.trim();
        if (raw.length === 0) {
            return '0.0';
        }
        const n: number = parseFloat(raw);
        if (isNaN(n)) {
            if (raw === '优秀')
                return '4.0';
            if (raw === '良好')
                return '3.8';
            if (raw === '中等')
                return '3.2';
            if (raw === '及格')
                return '2.4';
            if (raw === '通过')
                return '3.2';
            return '0.0';
        }
        if (n >= 95)
            return '4.0';
        if (n >= 90)
            return '3.9';
        if (n >= 84)
            return '3.8';
        if (n >= 80)
            return '3.6';
        if (n >= 76)
            return '3.4';
        if (n >= 73)
            return '3.2';
        if (n >= 70)
            return '3.0';
        if (n >= 67)
            return '2.7';
        if (n >= 64)
            return '2.4';
        if (n >= 62)
            return '2.2';
        if (n >= 60)
            return '2.0';
        return '0.0';
    }
    private async openDetail(item: ScoreItemModel): Promise<void> {
        this.showDetail = true;
        this.detailList = [];
        try {
            this.detailList = await ScoreService.getInstance().getScoreDetail(item.jxbid, item.xnxqdm);
        }
        catch (e) {
            this.detailList = [];
        }
    }
    scoreCard(item: ScoreItemModel, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.width('100%');
            Column.backgroundColor('#ffffff');
            Column.borderRadius(12);
            Column.clip(true);
            Column.onClick(() => {
                this.openDetail(item);
            });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 顶部深蓝条：课程名 + 课程性质
            Row.create();
            // 顶部深蓝条：课程名 + 课程性质
            Row.width('100%');
            // 顶部深蓝条：课程名 + 课程性质
            Row.padding({ left: 16, right: 16, top: 16, bottom: 8 });
            // 顶部深蓝条：课程名 + 课程性质
            Row.backgroundColor('#3f5f90');
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create((item.sfjg === '0' ? '[挂] ' : '') + item.xskcm);
            Text.fontSize(14);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor('#ffffff');
            Text.maxLines(1);
            Text.textOverflow({ overflow: TextOverflow.Ellipsis });
            Text.layoutWeight(1);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (item.xgxklbdmDisplay.length > 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(item.xgxklbdmDisplay);
                        Text.fontSize(13);
                        Text.fontWeight(FontWeight.Bold);
                        Text.fontColor('#ffffff');
                        Text.margin({ left: 8 });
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
        // 顶部深蓝条：课程名 + 课程性质
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 底部：学分 / GPA / 成绩
            Row.create();
            // 底部：学分 / GPA / 成绩
            Row.width('100%');
            // 底部：学分 / GPA / 成绩
            Row.padding({ left: 16, right: 16, top: 12, bottom: 16 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('学分: ' + item.xf);
            Text.fontSize(14);
            Text.fontColor('#444444');
            Text.layoutWeight(2);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('GPA: ' + this.gpaOf(item));
            Text.fontSize(14);
            Text.fontColor('#444444');
            Text.layoutWeight(3);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('成绩: ' + this.scoreStr(item));
            Text.fontSize(14);
            Text.fontColor('#444444');
            Text.layoutWeight(3);
        }, Text);
        Text.pop();
        // 底部：学分 / GPA / 成绩
        Row.pop();
        Column.pop();
    }
    pickerDialog(title: string, options: string[], onPick: (v: string) => void, allLabel: string, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.width('80%');
            Column.padding(20);
            Column.backgroundColor('#ffffff');
            Column.borderRadius(16);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(title);
            Text.fontSize(16);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor('#182431');
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.margin({ top: 12 });
            Column.backgroundColor('#f7f7ff');
            Column.borderRadius(10);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.width('100%');
            Row.height(46);
            Row.padding({ left: 16, right: 16 });
            Row.onClick(() => {
                onPick('');
            });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(allLabel);
            Text.fontSize(15);
            Text.fontColor('#182431');
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Blank.create();
        }, Blank);
        Blank.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.chosenSemester === '' && title.indexOf('学期') >= 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('✓');
                        Text.fontColor('#3f5f90');
                        Text.fontSize(15);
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
            If.create();
            if (this.chosenStatus === '' && title.indexOf('类型') >= 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('✓');
                        Text.fontColor('#3f5f90');
                        Text.fontSize(15);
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
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            ForEach.create();
            const forEachItemGenFunction = _item => {
                const opt = _item;
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Row.create();
                    Row.width('100%');
                    Row.height(46);
                    Row.padding({ left: 16, right: 16 });
                    Row.onClick(() => {
                        onPick(opt);
                    });
                }, Row);
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Text.create(opt);
                    Text.fontSize(15);
                    Text.fontColor('#182431');
                }, Text);
                Text.pop();
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Blank.create();
                }, Blank);
                Blank.pop();
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    If.create();
                    if ((title.indexOf('学期') >= 0 && opt === this.chosenSemester) ||
                        (title.indexOf('类型') >= 0 && opt === this.chosenStatus)) {
                        this.ifElseBranchUpdateFunction(0, () => {
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Text.create('✓');
                                Text.fontColor('#3f5f90');
                                Text.fontSize(15);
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
                Row.pop();
            };
            this.forEachUpdateFunction(elmtId, options, forEachItemGenFunction, (opt: string) => opt, false, false);
        }, ForEach);
        ForEach.pop();
        Column.pop();
        Column.pop();
    }
    detailDialog(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.width('85%');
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
            Text.create('成绩详情');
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
            if (this.detailList.length === 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('未提供详情信息');
                        Text.fontSize(14);
                        Text.fontColor('#667085');
                        Text.margin({ top: 30, bottom: 30 });
                    }, Text);
                    Text.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        ForEach.create();
                        const forEachItemGenFunction = _item => {
                            const d = _item;
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Row.create();
                                Row.width('100%');
                                Row.height(42);
                                Row.padding({ left: 12, right: 12 });
                                Row.backgroundColor('#f7f7ff');
                                Row.borderRadius(8);
                                Row.margin({ bottom: 6 });
                            }, Row);
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Text.create(d.content);
                                Text.fontSize(14);
                                Text.fontColor('#182431');
                                Text.layoutWeight(1);
                            }, Text);
                            Text.pop();
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Text.create(d.ratio);
                                Text.fontSize(13);
                                Text.fontColor('#667085');
                                Text.margin({ right: 10 });
                            }, Text);
                            Text.pop();
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Text.create(d.score);
                                Text.fontSize(14);
                                Text.fontWeight(FontWeight.Medium);
                                Text.fontColor('#3f5f90');
                            }, Text);
                            Text.pop();
                            Row.pop();
                        };
                        this.forEachUpdateFunction(elmtId, this.detailList, forEachItemGenFunction, (d: ComposeDetail) => d.content + d.ratio, false, false);
                    }, ForEach);
                    ForEach.pop();
                });
            }
        }, If);
        If.pop();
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
            Text.create('成绩查询');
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
            Image.create({ "id": 16777376, "type": 20000, params: [], "bundleName": "com.lqsy.xdyou", "moduleName": "entry" });
            Image.width(22);
            Image.height(22);
            Image.objectFit(ImageFit.Contain);
            Image.margin({ right: 14 });
            Image.onClick(() => {
                this.loadData();
                ToastUtil.show('正在获取最新成绩信息');
            });
        }, Image);
        Row.pop();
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
                        Text.create('正在获取最新成绩信息，请不要退出页面');
                        Text.fontSize(13);
                        Text.fontColor('#667085');
                        Text.margin({ top: 10 });
                    }, Text);
                    Text.pop();
                    Column.pop();
                });
            }
            else if (this.errorText.length > 0 && this.all.length === 0) {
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
                        Button.height(36);
                        Button.backgroundColor('#3f5f90');
                        Button.fontColor('#ffffff');
                        Button.margin({ top: 14 });
                        Button.onClick(() => {
                            this.loadData();
                        });
                    }, Button);
                    Button.pop();
                    Column.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(2, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.width('100%');
                        Column.layoutWeight(1);
                        Column.padding({ left: 12, right: 12 });
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        // 搜索框
                        Row.create();
                        // 搜索框
                        Row.width('100%');
                        // 搜索框
                        Row.height(42);
                        // 搜索框
                        Row.backgroundColor('#ffffff');
                        // 搜索框
                        Row.borderRadius(21);
                        // 搜索框
                        Row.border({ width: 1, color: '#E3E6EB' });
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Image.create({ "id": 16777378, "type": 20000, params: [], "bundleName": "com.lqsy.xdyou", "moduleName": "entry" });
                        Image.width(20);
                        Image.height(20);
                        Image.margin({ left: 10, right: 6 });
                    }, Image);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        TextInput.create({ placeholder: '搜索成绩记录', text: this.searchText });
                        TextInput.fontSize(14);
                        TextInput.backgroundColor('#ffffff');
                        TextInput.height(42);
                        TextInput.layoutWeight(1);
                        TextInput.onChange((value: string) => {
                            this.searchText = value;
                            this.applyFilter();
                        });
                    }, TextInput);
                    // 搜索框
                    Row.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        // 学期 / 类型筛选
                        Row.create();
                        // 学期 / 类型筛选
                        Row.width('100%');
                        // 学期 / 类型筛选
                        Row.margin({ top: 8 });
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Button.createWithLabel('学期 ' + (this.chosenSemester === '' ? '所有学期' : this.chosenSemester));
                        Button.height(34);
                        Button.fontSize(13);
                        Button.backgroundColor('#f7f7ff');
                        Button.fontColor('#3f5f90');
                        Button.layoutWeight(1);
                        Button.onClick(() => {
                            this.showSemesterDialog = true;
                        });
                    }, Button);
                    Button.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Button.createWithLabel('类型 ' + (this.chosenStatus === '' ? '所有类型' : this.chosenStatus));
                        Button.height(34);
                        Button.fontSize(13);
                        Button.backgroundColor('#f7f7ff');
                        Button.fontColor('#3f5f90');
                        Button.layoutWeight(1);
                        Button.margin({ left: 8 });
                        Button.onClick(() => {
                            this.showTypeDialog = true;
                        });
                    }, Button);
                    Button.pop();
                    // 学期 / 类型筛选
                    Row.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        If.create();
                        if (this.toShow.length === 0) {
                            this.ifElseBranchUpdateFunction(0, () => {
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Column.create();
                                    Column.width('100%');
                                    Column.layoutWeight(1);
                                    Column.justifyContent(FlexAlign.Center);
                                }, Column);
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Text.create('未筛查到符合请求的记录');
                                    Text.fontSize(14);
                                    Text.fontColor('#667085');
                                }, Text);
                                Text.pop();
                                Column.pop();
                            });
                        }
                        else {
                            this.ifElseBranchUpdateFunction(1, () => {
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    List.create();
                                    List.width('100%');
                                    List.layoutWeight(1);
                                    List.scrollBar(BarState.Off);
                                    List.margin({ top: 6 });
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
                                                ListItem.margin({ top: 8 });
                                            };
                                            const deepRenderFunction = (elmtId, isInitialRender) => {
                                                itemCreation(elmtId, isInitialRender);
                                                this.scoreCard.bind(this)(item);
                                                ListItem.pop();
                                            };
                                            this.observeComponentCreation2(itemCreation2, ListItem);
                                            ListItem.pop();
                                        }
                                    };
                                    this.forEachUpdateFunction(elmtId, this.toShow, forEachItemGenFunction, (item: ScoreItemModel) => item.jxbid + item.xskcm, false, false);
                                }, ForEach);
                                ForEach.pop();
                                List.pop();
                            });
                        }
                    }, If);
                    If.pop();
                    Column.pop();
                });
            }
        }, If);
        If.pop();
        Column.pop();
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
                    this.pickerDialog.bind(this)('选择学期', ObservedObject.GetRawObject(this.semesters), (v: string) => {
                        this.chosenSemester = v;
                        this.showSemesterDialog = false;
                        this.applyFilter();
                    }, '所有学期');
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
            if (this.showTypeDialog) {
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
                            this.showTypeDialog = false;
                        });
                    }, Column);
                    Column.pop();
                    this.pickerDialog.bind(this)('选择类型', ObservedObject.GetRawObject(this.statuses), (v: string) => {
                        this.chosenStatus = v;
                        this.showTypeDialog = false;
                        this.applyFilter();
                    }, '所有类型');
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
                    this.detailDialog.bind(this)();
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
        return "Score";
    }
}
registerNamedRoute(() => new Score(undefined, {}), "", { bundleName: "com.lqsy.xdyou", moduleName: "entry", pagePath: "pages/Score", pageFullPath: "entry/src/main/ets/pages/Score", integratedHsp: "false", moduleType: "followWithHap" });
