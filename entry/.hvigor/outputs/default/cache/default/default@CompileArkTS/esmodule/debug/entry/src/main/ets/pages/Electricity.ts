if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface Electricity_Params {
    bundle?: ElecFullBundle | null;
    loading?: boolean;
    errorText?: string;
}
import router from "@ohos:router";
import { ElectricityService } from "@normalized:N&&&entry/src/main/ets/services/ElectricityService&";
import type { ElecFullBundle, ElecDailyItem } from "@normalized:N&&&entry/src/main/ets/services/ElectricityService&";
import { ToastUtil } from "@normalized:N&&&entry/src/main/ets/common/utils/ToastUtil&";
class Electricity extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__bundle = new ObservedPropertyObjectPU(null, this, "bundle");
        this.__loading = new ObservedPropertySimplePU(true, this, "loading");
        this.__errorText = new ObservedPropertySimplePU('', this, "errorText");
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: Electricity_Params) {
        if (params.bundle !== undefined) {
            this.bundle = params.bundle;
        }
        if (params.loading !== undefined) {
            this.loading = params.loading;
        }
        if (params.errorText !== undefined) {
            this.errorText = params.errorText;
        }
    }
    updateStateVars(params: Electricity_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__bundle.purgeDependencyOnElmtId(rmElmtId);
        this.__loading.purgeDependencyOnElmtId(rmElmtId);
        this.__errorText.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__bundle.aboutToBeDeleted();
        this.__loading.aboutToBeDeleted();
        this.__errorText.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __bundle: ObservedPropertyObjectPU<ElecFullBundle | null>;
    get bundle() {
        return this.__bundle.get();
    }
    set bundle(newValue: ElecFullBundle | null) {
        this.__bundle.set(newValue);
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
    aboutToAppear(): void {
        this.loadData();
    }
    private async loadData(): Promise<void> {
        this.loading = true;
        this.errorText = '';
        this.bundle = null;
        try {
            this.bundle = await ElectricityService.fetchFullEnergyInfo();
        }
        catch (e) {
            this.errorText = '加载失败，请检查网络或登录状态';
        }
        this.loading = false;
    }
    private bundleSafe(): ElecFullBundle {
        const b: ElecFullBundle | null = this.bundle;
        if (b !== null && b !== undefined) {
            return b;
        }
        const e: ElecFullBundle = {
            result: {
                remain: '—', metID: '', nodeID: '', date: '',
                waterRemain: '—', waterMetID: '', waterDate: '',
                daily: [], waterDaily: []
            },
            apiHeaders: {}
        };
        return e;
    }
    bigCard(title: string, value: string, unit: string, sub: string, color: string, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.alignItems(HorizontalAlign.Start);
            Column.width('100%');
            Column.height(104);
            Column.padding(16);
            Column.backgroundColor('#f7f7ff');
            Column.borderRadius(14);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.width('100%');
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(title);
            Text.fontSize(13);
            Text.fontColor('#667085');
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Blank.create();
        }, Blank);
        Blank.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(sub);
            Text.fontSize(11);
            Text.fontColor('#99A2AF');
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.width('100%');
            Row.margin({ top: 8 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(value);
            Text.fontSize(34);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(color);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(unit);
            Text.fontSize(14);
            Text.fontColor('#667085');
            Text.margin({ left: 6, bottom: 6 });
        }, Text);
        Text.pop();
        Row.pop();
        Column.pop();
    }
    dailyRow(item: ElecDailyItem, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.width('100%');
            Row.height(54);
            Row.padding({ left: 14, right: 14 });
            Row.backgroundColor('#f7f7ff');
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.alignItems(HorizontalAlign.Start);
            Column.layoutWeight(1);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(item.date);
            Text.fontSize(14);
            Text.fontColor('#182431');
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('上次抄读 ' + item.prevDate);
            Text.fontSize(11);
            Text.fontColor('#99A2AF');
            Text.margin({ top: 3 });
        }, Text);
        Text.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(item.use + ' kWh');
            Text.fontSize(15);
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor('#3f5f90');
        }, Text);
        Text.pop();
        Row.pop();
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
            Text.create('水电查询');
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
                ToastUtil.show('正在刷新水电数据...');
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
                        Text.create('正在加载水电数据...');
                        Text.fontSize(13);
                        Text.fontColor('#667085');
                        Text.margin({ top: 10 });
                    }, Text);
                    Text.pop();
                    Column.pop();
                });
            }
            else if (this.errorText.length > 0 || this.bundle === null || this.bundle === undefined) {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.width('100%');
                        Column.layoutWeight(1);
                        Column.justifyContent(FlexAlign.Center);
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(this.errorText.length > 0 ? this.errorText : '暂无数据');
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
                        Scroll.create();
                        Scroll.width('100%');
                        Scroll.layoutWeight(1);
                        Scroll.scrollBar(BarState.Off);
                    }, Scroll);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.width('100%');
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.margin({ left: 12, right: 12, top: 12 });
                    }, Column);
                    this.bigCard.bind(this)('电费余量', this.bundleSafe().result.remain, 'kWh', '抄表 ' + this.bundleSafe().result.date, '#3f5f90');
                    Column.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.margin({ left: 12, right: 12, top: 10 });
                    }, Column);
                    this.bigCard.bind(this)('水费读数', this.bundleSafe().result.waterRemain, '', '抄表 ' + this.bundleSafe().result.waterDate, '#59a14f');
                    Column.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        If.create();
                        if (this.bundleSafe().result.daily.length > 0) {
                            this.ifElseBranchUpdateFunction(0, () => {
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Text.create('每日用电');
                                    Text.fontSize(14);
                                    Text.fontWeight(FontWeight.Bold);
                                    Text.fontColor('#3f5f90');
                                    Text.margin({ left: 16, top: 14, bottom: 6 });
                                }, Text);
                                Text.pop();
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Column.create();
                                    Column.borderRadius(14);
                                    Column.clip(true);
                                    Column.margin({ left: 12, right: 12 });
                                }, Column);
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    ForEach.create();
                                    const forEachItemGenFunction = _item => {
                                        const item = _item;
                                        this.dailyRow.bind(this)(item);
                                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                                            If.create();
                                            if (this.bundleSafe().result.daily.indexOf(item) < this.bundleSafe().result.daily.length - 1) {
                                                this.ifElseBranchUpdateFunction(0, () => {
                                                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                                                        Divider.create();
                                                        Divider.color('#E8E8E8');
                                                        Divider.strokeWidth(0.5);
                                                        Divider.margin({ left: 14, right: 14 });
                                                    }, Divider);
                                                });
                                            }
                                            else {
                                                this.ifElseBranchUpdateFunction(1, () => {
                                                });
                                            }
                                        }, If);
                                        If.pop();
                                    };
                                    this.forEachUpdateFunction(elmtId, this.bundleSafe().result.daily, forEachItemGenFunction, (item: ElecDailyItem) => item.date, false, false);
                                }, ForEach);
                                ForEach.pop();
                                Column.pop();
                            });
                        }
                        else {
                            this.ifElseBranchUpdateFunction(1, () => {
                            });
                        }
                    }, If);
                    If.pop();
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
        return "Electricity";
    }
}
registerNamedRoute(() => new Electricity(undefined, {}), "", { bundleName: "com.lqsy.xdyou", moduleName: "entry", pagePath: "pages/Electricity", pageFullPath: "entry/src/main/ets/pages/Electricity", integratedHsp: "false", moduleType: "followWithHap" });
