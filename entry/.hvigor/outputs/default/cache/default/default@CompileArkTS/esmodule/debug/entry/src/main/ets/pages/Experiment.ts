if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface Experiment_Params {
    physics?: ExperimentData[];
    others?: ExperimentData[];
    loading?: boolean;
    errorText?: string;
    progressText?: string;
    hasPhysicsPwd?: boolean;
}
import router from "@ohos:router";
import { ExperimentService } from "@normalized:N&&&entry/src/main/ets/services/ExperimentService&";
import type { ExperimentData } from '../services/Models';
import { PreferenceUtil } from "@normalized:N&&&entry/src/main/ets/common/database/PreferenceUtil&";
import { ToastUtil } from "@normalized:N&&&entry/src/main/ets/common/utils/ToastUtil&";
class Experiment extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__physics = new ObservedPropertyObjectPU([], this, "physics");
        this.__others = new ObservedPropertyObjectPU([], this, "others");
        this.__loading = new ObservedPropertySimplePU(true, this, "loading");
        this.__errorText = new ObservedPropertySimplePU('', this, "errorText");
        this.__progressText = new ObservedPropertySimplePU('', this, "progressText");
        this.__hasPhysicsPwd = new ObservedPropertySimplePU(false, this, "hasPhysicsPwd");
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: Experiment_Params) {
        if (params.physics !== undefined) {
            this.physics = params.physics;
        }
        if (params.others !== undefined) {
            this.others = params.others;
        }
        if (params.loading !== undefined) {
            this.loading = params.loading;
        }
        if (params.errorText !== undefined) {
            this.errorText = params.errorText;
        }
        if (params.progressText !== undefined) {
            this.progressText = params.progressText;
        }
        if (params.hasPhysicsPwd !== undefined) {
            this.hasPhysicsPwd = params.hasPhysicsPwd;
        }
    }
    updateStateVars(params: Experiment_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__physics.purgeDependencyOnElmtId(rmElmtId);
        this.__others.purgeDependencyOnElmtId(rmElmtId);
        this.__loading.purgeDependencyOnElmtId(rmElmtId);
        this.__errorText.purgeDependencyOnElmtId(rmElmtId);
        this.__progressText.purgeDependencyOnElmtId(rmElmtId);
        this.__hasPhysicsPwd.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__physics.aboutToBeDeleted();
        this.__others.aboutToBeDeleted();
        this.__loading.aboutToBeDeleted();
        this.__errorText.aboutToBeDeleted();
        this.__progressText.aboutToBeDeleted();
        this.__hasPhysicsPwd.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __physics: ObservedPropertyObjectPU<ExperimentData[]>;
    get physics() {
        return this.__physics.get();
    }
    set physics(newValue: ExperimentData[]) {
        this.__physics.set(newValue);
    }
    private __others: ObservedPropertyObjectPU<ExperimentData[]>;
    get others() {
        return this.__others.get();
    }
    set others(newValue: ExperimentData[]) {
        this.__others.set(newValue);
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
    private __progressText: ObservedPropertySimplePU<string>;
    get progressText() {
        return this.__progressText.get();
    }
    set progressText(newValue: string) {
        this.__progressText.set(newValue);
    }
    private __hasPhysicsPwd: ObservedPropertySimplePU<boolean>;
    get hasPhysicsPwd() {
        return this.__hasPhysicsPwd.get();
    }
    set hasPhysicsPwd(newValue: boolean) {
        this.__hasPhysicsPwd.set(newValue);
    }
    aboutToAppear(): void {
        this.hasPhysicsPwd = PreferenceUtil.getBool('physics_pwd_set', false) ||
            PreferenceUtil.getString('physics_pwd').length > 0;
        this.loadData();
    }
    private async loadData(): Promise<void> {
        this.loading = true;
        this.errorText = '';
        this.progressText = '';
        try {
            const tasks: Promise<void>[] = [];
            if (this.hasPhysicsPwd) {
                tasks.push(this.loadPhysics());
            }
            tasks.push(this.loadOthers());
            await Promise.all(tasks);
        }
        catch (e) {
            this.errorText = '部分数据加载失败';
        }
        this.loading = false;
    }
    private async loadPhysics(): Promise<void> {
        try {
            const tgc: string = await ExperimentService.getInstance().getCasTgc();
            this.physics = await ExperimentService.getInstance().fetchSysjScheduleWithTgc(tgc, (week: number, total: number) => {
                this.progressText = '正在获取物理实验 ' + week.toString() + '/' + total.toString();
            });
        }
        catch (e) {
            this.physics = [];
        }
    }
    private async loadOthers(): Promise<void> {
        try {
            this.others = await ExperimentService.getInstance().fetchOtherExperimentsNoLogin();
        }
        catch (e) {
            this.others = [];
        }
    }
    private timeText(item: ExperimentData): string {
        if (item.timeRanges.length === 0) {
            return '时间待定';
        }
        const parts: string[] = [];
        for (const t of item.timeRanges) {
            parts.push(t.startTime + ' ~ ' + t.endTime);
        }
        return parts.join('；');
    }
    expCard(item: ExperimentData, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.alignItems(HorizontalAlign.Start);
            Column.width('100%');
            Column.padding(14);
            Column.backgroundColor('#f7f7ff');
            Column.borderRadius(12);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.width('100%');
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(item.name);
            Text.fontSize(15);
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor('#182431');
            Text.layoutWeight(1);
            Text.maxLines(1);
            Text.textOverflow({ overflow: TextOverflow.Ellipsis });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (item.score.length > 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(item.score);
                        Text.fontSize(13);
                        Text.fontWeight(FontWeight.Bold);
                        Text.fontColor('#3f5f90');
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
            Text.create('教室：' + (item.classroom.length > 0 ? item.classroom : '待定'));
            Text.fontSize(12);
            Text.fontColor('#667085');
            Text.margin({ top: 6 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('教师：' + (item.teacher.length > 0 ? item.teacher : '待定'));
            Text.fontSize(12);
            Text.fontColor('#667085');
            Text.margin({ top: 3 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.timeText(item));
            Text.fontSize(12);
            Text.fontColor('#667085');
            Text.margin({ top: 3 });
        }, Text);
        Text.pop();
        Column.pop();
    }
    groupSection(title: string, list: ExperimentData[], parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (list.length > 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(title + '（' + list.length.toString() + '）');
                        Text.fontSize(14);
                        Text.fontWeight(FontWeight.Bold);
                        Text.fontColor('#3f5f90');
                        Text.margin({ left: 16, top: 14, bottom: 6 });
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        ForEach.create();
                        const forEachItemGenFunction = _item => {
                            const item = _item;
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Column.create();
                                Column.margin({ left: 12, right: 12, bottom: 8 });
                            }, Column);
                            this.expCard.bind(this)(item);
                            Column.pop();
                        };
                        this.forEachUpdateFunction(elmtId, list, forEachItemGenFunction, (item: ExperimentData) => item.name + this.timeText(item), false, false);
                    }, ForEach);
                    ForEach.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
    }
    initialRender() {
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
            Text.create('实验信息');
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
                ToastUtil.show('正在刷新实验信息...');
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
                        Text.create(this.progressText.length > 0 ? this.progressText : '正在加载实验信息...');
                        Text.fontSize(13);
                        Text.fontColor('#667085');
                        Text.margin({ top: 10 });
                    }, Text);
                    Text.pop();
                    Column.pop();
                });
            }
            else if (this.physics.length === 0 && this.others.length === 0) {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.width('100%');
                        Column.layoutWeight(1);
                        Column.justifyContent(FlexAlign.Center);
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(this.errorText.length > 0 ? this.errorText :
                            (this.hasPhysicsPwd ? '暂无实验数据' : '请在设置中填写物理实验密码以获取实验数据'));
                        Text.fontSize(14);
                        Text.fontColor('#667085');
                        Text.textAlign(TextAlign.Center);
                        Text.margin({ left: 24, right: 24 });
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
                        Scroll.create();
                        Scroll.width('100%');
                        Scroll.layoutWeight(1);
                        Scroll.scrollBar(BarState.Off);
                    }, Scroll);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.width('100%');
                    }, Column);
                    this.groupSection.bind(this)('物理实验', ObservedObject.GetRawObject(this.physics));
                    this.groupSection.bind(this)('其他实验', ObservedObject.GetRawObject(this.others));
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Blank.create();
                        Blank.height(20);
                    }, Blank);
                    Blank.pop();
                    Column.pop();
                    Scroll.pop();
                });
            }
        }, If);
        If.pop();
        Column.pop();
    }
    rerender() {
        this.updateDirtyElements();
    }
    static getEntryName(): string {
        return "Experiment";
    }
}
registerNamedRoute(() => new Experiment(undefined, {}), "", { bundleName: "com.lqsy.xdyou", moduleName: "entry", pagePath: "pages/Experiment", pageFullPath: "entry/src/main/ets/pages/Experiment", integratedHsp: "false", moduleType: "followWithHap" });
