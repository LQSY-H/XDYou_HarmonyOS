if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface SchoolNet_Params {
    currentTabIndex?: number;
    usage?: ZfwUsageData | null;
    usageLoading?: boolean;
    usageError?: string;
    info?: Record<string, string | number>;
    infoLoading?: boolean;
    infoError?: string;
}
import router from "@ohos:router";
import { SchoolnetService } from "@normalized:N&&&entry/src/main/ets/services/SchoolnetService&";
import type { ZfwUsageData, ZfwIpEntry } from "@normalized:N&&&entry/src/main/ets/services/SchoolnetService&";
import { PreferenceUtil } from "@normalized:N&&&entry/src/main/ets/common/database/PreferenceUtil&";
import { ToastUtil } from "@normalized:N&&&entry/src/main/ets/common/utils/ToastUtil&";
class SchoolNet extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__currentTabIndex = new ObservedPropertySimplePU(0, this, "currentTabIndex");
        this.__usage = new ObservedPropertyObjectPU(null, this, "usage");
        this.__usageLoading = new ObservedPropertySimplePU(true, this, "usageLoading");
        this.__usageError = new ObservedPropertySimplePU('', this, "usageError");
        this.__info = new ObservedPropertyObjectPU({}, this, "info");
        this.__infoLoading = new ObservedPropertySimplePU(true, this, "infoLoading");
        this.__infoError = new ObservedPropertySimplePU('', this, "infoError");
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: SchoolNet_Params) {
        if (params.currentTabIndex !== undefined) {
            this.currentTabIndex = params.currentTabIndex;
        }
        if (params.usage !== undefined) {
            this.usage = params.usage;
        }
        if (params.usageLoading !== undefined) {
            this.usageLoading = params.usageLoading;
        }
        if (params.usageError !== undefined) {
            this.usageError = params.usageError;
        }
        if (params.info !== undefined) {
            this.info = params.info;
        }
        if (params.infoLoading !== undefined) {
            this.infoLoading = params.infoLoading;
        }
        if (params.infoError !== undefined) {
            this.infoError = params.infoError;
        }
    }
    updateStateVars(params: SchoolNet_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__currentTabIndex.purgeDependencyOnElmtId(rmElmtId);
        this.__usage.purgeDependencyOnElmtId(rmElmtId);
        this.__usageLoading.purgeDependencyOnElmtId(rmElmtId);
        this.__usageError.purgeDependencyOnElmtId(rmElmtId);
        this.__info.purgeDependencyOnElmtId(rmElmtId);
        this.__infoLoading.purgeDependencyOnElmtId(rmElmtId);
        this.__infoError.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__currentTabIndex.aboutToBeDeleted();
        this.__usage.aboutToBeDeleted();
        this.__usageLoading.aboutToBeDeleted();
        this.__usageError.aboutToBeDeleted();
        this.__info.aboutToBeDeleted();
        this.__infoLoading.aboutToBeDeleted();
        this.__infoError.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __currentTabIndex: ObservedPropertySimplePU<number>; // 0 = 当前登录（默认先看），1 = 一站式账号
    get currentTabIndex() {
        return this.__currentTabIndex.get();
    }
    set currentTabIndex(newValue: number) {
        this.__currentTabIndex.set(newValue);
    }
    // Tab1 一站式账号
    private __usage: ObservedPropertyObjectPU<ZfwUsageData | null>;
    get usage() {
        return this.__usage.get();
    }
    set usage(newValue: ZfwUsageData | null) {
        this.__usage.set(newValue);
    }
    private __usageLoading: ObservedPropertySimplePU<boolean>;
    get usageLoading() {
        return this.__usageLoading.get();
    }
    set usageLoading(newValue: boolean) {
        this.__usageLoading.set(newValue);
    }
    private __usageError: ObservedPropertySimplePU<string>;
    get usageError() {
        return this.__usageError.get();
    }
    set usageError(newValue: string) {
        this.__usageError.set(newValue);
    }
    // Tab2 当前登录
    private __info: ObservedPropertyObjectPU<Record<string, string | number>>;
    get info() {
        return this.__info.get();
    }
    set info(newValue: Record<string, string | number>) {
        this.__info.set(newValue);
    }
    private __infoLoading: ObservedPropertySimplePU<boolean>;
    get infoLoading() {
        return this.__infoLoading.get();
    }
    set infoLoading(newValue: boolean) {
        this.__infoLoading.set(newValue);
    }
    private __infoError: ObservedPropertySimplePU<string>;
    get infoError() {
        return this.__infoError.get();
    }
    set infoError(newValue: string) {
        this.__infoError.set(newValue);
    }
    aboutToAppear(): void {
        this.loadUsage();
        this.loadInfo();
    }
    private async loadUsage(): Promise<void> {
        this.usageLoading = true;
        this.usageError = '';
        try {
            this.usage = await SchoolnetService.getInstance().getZfwUsage();
        }
        catch (e) {
            this.usageError = '获取失败，请检查网络或密码设置';
        }
        this.usageLoading = false;
    }
    private async loadInfo(): Promise<void> {
        this.infoLoading = true;
        this.infoError = '';
        try {
            this.info = await SchoolnetService.getInstance().getCurrentOnlineInfo();
            const err: string = String(this.info['error'] ?? this.info['res'] ?? '');
            if (err.indexOf('not_online') >= 0) {
                this.infoError = '非校园网';
            }
        }
        catch (e) {
            this.infoError = '获取失败，请检查网络';
        }
        this.infoLoading = false;
    }
    private formatBytes(n: number): string {
        if (n <= 0) {
            return '0 B';
        }
        if (n >= 1024 * 1024 * 1024) {
            return (n / (1024 * 1024 * 1024)).toFixed(2) + ' GB';
        }
        if (n >= 1024 * 1024) {
            return (n / (1024 * 1024)).toFixed(2) + ' MB';
        }
        if (n >= 1024) {
            return (n / 1024).toFixed(2) + ' KB';
        }
        return n.toString() + ' B';
    }
    private numOf(key: string): number {
        const v: string | number | undefined = this.info[key];
        if (v === undefined) {
            return 0;
        }
        const n: number = typeof v === 'number' ? v : parseFloat(String(v));
        return isNaN(n) ? 0 : n;
    }
    private usedBytes(): number {
        const s: number = this.numOf('sum_bytes');
        return s > 0 ? s : this.numOf('sum_flow');
    }
    private remainBytes(): number {
        const r: number = this.numOf('remain_bytes');
        return r > 0 ? r : this.numOf('remain_flow');
    }
    private usedPercent(): number {
        const sum: number = this.usedBytes();
        const remain: number = this.remainBytes();
        const total: number = sum + remain;
        return total > 0 ? (sum / total) * 100 : 0;
    }
    noticeBox(text: string, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(text);
            Text.fontSize(14);
            Text.fontColor('#E65100');
            Text.lineHeight(20);
            Text.width('100%');
            Text.padding(16);
            Text.backgroundColor('#FFF3E0');
            Text.borderRadius(12);
            Text.border({ width: 1, color: '#FFCC80' });
        }, Text);
        Text.pop();
    }
    infoItem(label: string, value: string, color: string, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.width('100%');
            Row.padding({ left: 12, right: 12, top: 8, bottom: 8 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(label + '：');
            Text.fontSize(16);
            Text.fontColor('#757575');
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(value);
            Text.fontSize(16);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(color);
            Text.layoutWeight(1);
        }, Text);
        Text.pop();
        Row.pop();
    }
    netDataRow(label: string, value: string, color: string, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.width('100%');
            Row.padding({ top: 4, bottom: 4 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(label);
            Text.fontSize(16);
            Text.fontColor('#444444');
            Text.layoutWeight(1);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(value);
            Text.fontSize(16);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor(color);
            Text.padding({ left: 12, right: 12, top: 6, bottom: 6 });
            Text.backgroundColor('#' + '1A' + color.substring(1));
            Text.borderRadius(20);
        }, Text);
        Text.pop();
        Row.pop();
    }
    usageTab(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.width('100%');
            Column.layoutWeight(1);
            Column.justifyContent(FlexAlign.Start);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.usageLoading) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.width('100%');
                        Column.padding({ top: 40 });
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        LoadingProgress.create();
                        LoadingProgress.width(32);
                        LoadingProgress.height(32);
                        LoadingProgress.color('#3f5f90');
                    }, LoadingProgress);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('正在获取校园网信息');
                        Text.fontSize(13);
                        Text.fontColor('#667085');
                        Text.margin({ top: 10 });
                    }, Text);
                    Text.pop();
                    Column.pop();
                });
            }
            else if (this.usageError.length > 0 || this.usage === null) {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.width('100%');
                        Column.padding({ top: 40 });
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(this.usageError.length > 0 ? this.usageError : '暂无数据');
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
                            this.loadUsage();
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
                        Column.padding({ top: 24, left: 12, right: 12 });
                    }, Column);
                    this.noticeBox.bind(this)('这是登录到 PDA 账户的校园网信息\n\n注意: 流量计费采用GB单位（1000进制）\n\n如果没有看到信息，请访问 zfw.xidian.edu.cn 重置网络密码');
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.width('100%');
                        Column.backgroundColor('#ffffff');
                        Column.borderRadius(12);
                        Column.clip(true);
                        Column.margin({ top: 8 });
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create();
                        Row.width('100%');
                        Row.backgroundColor('#3f5f90');
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('账户概览');
                        Text.fontSize(16);
                        Text.fontWeight(FontWeight.Bold);
                        Text.fontColor('#ffffff');
                        Text.padding({ left: 12, right: 12, top: 10, bottom: 10 });
                    }, Text);
                    Text.pop();
                    Row.pop();
                    this.infoItem.bind(this)('账号', PreferenceUtil.getString('ids_account'), '#3f5f90');
                    this.infoItem.bind(this)('已使用流量', this.usage.usedFlow.length > 0 ? this.usage.usedFlow : '—', '#2e7d32');
                    this.infoItem.bind(this)('余额', this.usage.remainFlow.length > 0 ? this.usage.remainFlow : '—', '#2e7d32');
                    Column.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        If.create();
                        if (this.usage.ipList.length > 0) {
                            this.ifElseBranchUpdateFunction(0, () => {
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Column.create();
                                    Column.width('100%');
                                    Column.backgroundColor('#ffffff');
                                    Column.borderRadius(12);
                                    Column.clip(true);
                                    Column.margin({ top: 8 });
                                }, Column);
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Row.create();
                                    Row.width('100%');
                                    Row.padding({ top: 10, bottom: 10 });
                                    Row.backgroundColor('#3f5f90');
                                }, Row);
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Text.create('在线设备IP');
                                    Text.fontSize(13);
                                    Text.fontWeight(FontWeight.Bold);
                                    Text.fontColor('#ffffff');
                                    Text.textAlign(TextAlign.Center);
                                    Text.layoutWeight(3);
                                }, Text);
                                Text.pop();
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Text.create('上线时间');
                                    Text.fontSize(13);
                                    Text.fontWeight(FontWeight.Bold);
                                    Text.fontColor('#ffffff');
                                    Text.textAlign(TextAlign.Center);
                                    Text.layoutWeight(4);
                                }, Text);
                                Text.pop();
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Text.create('流量用量');
                                    Text.fontSize(13);
                                    Text.fontWeight(FontWeight.Bold);
                                    Text.fontColor('#ffffff');
                                    Text.textAlign(TextAlign.Center);
                                    Text.layoutWeight(3);
                                }, Text);
                                Text.pop();
                                Row.pop();
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    ForEach.create();
                                    const forEachItemGenFunction = _item => {
                                        const d = _item;
                                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                                            Row.create();
                                            Row.width('100%');
                                            Row.padding({ top: 10, bottom: 10 });
                                            Row.border({ width: { bottom: 1 }, color: '#E8E8E8' });
                                        }, Row);
                                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                                            Text.create(d.ip);
                                            Text.fontSize(14);
                                            Text.textAlign(TextAlign.Center);
                                            Text.layoutWeight(3);
                                        }, Text);
                                        Text.pop();
                                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                                            Text.create(d.onlineTime);
                                            Text.fontSize(14);
                                            Text.textAlign(TextAlign.Center);
                                            Text.layoutWeight(4);
                                        }, Text);
                                        Text.pop();
                                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                                            Text.create(d.usedFlow);
                                            Text.fontSize(14);
                                            Text.textAlign(TextAlign.Center);
                                            Text.layoutWeight(3);
                                        }, Text);
                                        Text.pop();
                                        Row.pop();
                                    };
                                    this.forEachUpdateFunction(elmtId, this.usage.ipList, forEachItemGenFunction, (d: ZfwIpEntry) => d.ip + d.onlineTime, false, false);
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
                        Button.createWithLabel('刷新');
                        Button.width('100%');
                        Button.height(44);
                        Button.fontSize(16);
                        Button.backgroundColor('#3f5f90');
                        Button.fontColor('#ffffff');
                        Button.margin({ top: 16 });
                        Button.onClick(() => {
                            this.loadUsage();
                            ToastUtil.show('正在获取校园网信息');
                        });
                    }, Button);
                    Button.pop();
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
    currentTab(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.width('100%');
            Column.layoutWeight(1);
            Column.justifyContent(FlexAlign.Start);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.infoLoading) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.width('100%');
                        Column.padding({ top: 40 });
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        LoadingProgress.create();
                        LoadingProgress.width(32);
                        LoadingProgress.height(32);
                        LoadingProgress.color('#3f5f90');
                    }, LoadingProgress);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('正在获取校园网信息');
                        Text.fontSize(13);
                        Text.fontColor('#667085');
                        Text.margin({ top: 10 });
                    }, Text);
                    Text.pop();
                    Column.pop();
                });
            }
            else if (this.infoError.length > 0) {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.width('100%');
                        Column.padding({ top: 40 });
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(this.infoError);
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
                            this.loadInfo();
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
                        Column.padding({ top: 24, left: 12, right: 12 });
                    }, Column);
                    this.noticeBox.bind(this)('这是您正在使用中校园网的信息，可能和您登录 PDA 的信息不一致\n\n注意: 流量计费采用GB单位（1000进制）');
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.width('100%');
                        Column.backgroundColor('#ffffff');
                        Column.borderRadius(12);
                        Column.clip(true);
                        Column.margin({ top: 8 });
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create();
                        Row.width('100%');
                        Row.backgroundColor('#3f5f90');
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('账户概览');
                        Text.fontSize(16);
                        Text.fontWeight(FontWeight.Bold);
                        Text.fontColor('#ffffff');
                        Text.padding({ left: 12, right: 12, top: 10, bottom: 10 });
                    }, Text);
                    Text.pop();
                    Row.pop();
                    this.infoItem.bind(this)('账号', String(this.info['user_name'] ?? '—'), '#3f5f90');
                    this.infoItem.bind(this)('套餐类型', String(this.info['products_name'] ?? '—'), '#2e7d32');
                    this.infoItem.bind(this)('余额', this.numOf('user_balance') > 0 ? '¥' + (this.numOf('user_balance') / 100).toFixed(2) : '—', '#2e7d32');
                    Column.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.width('100%');
                        Column.backgroundColor('#ffffff');
                        Column.borderRadius(12);
                        Column.clip(true);
                        Column.margin({ top: 8 });
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create();
                        Row.width('100%');
                        Row.backgroundColor('#3f5f90');
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('流量使用情况');
                        Text.fontSize(16);
                        Text.fontWeight(FontWeight.Bold);
                        Text.fontColor('#ffffff');
                        Text.padding({ left: 12, right: 12, top: 10, bottom: 10 });
                    }, Text);
                    Text.pop();
                    Row.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Progress.create({ value: this.usedPercent(), total: 100, type: ProgressType.Linear });
                        Progress.width('100%');
                        Progress.height(6);
                        Progress.color('#3f5f90');
                        Progress.margin({ left: 12, right: 12, top: 12 });
                    }, Progress);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('已使用 ' + this.usedPercent().toFixed(1) + '%');
                        Text.fontSize(13);
                        Text.fontColor('#444444');
                        Text.textAlign(TextAlign.End);
                        Text.width('100%');
                        Text.padding({ left: 12, right: 12, top: 4 });
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.width('100%');
                        Column.padding({ left: 12, right: 12, top: 8, bottom: 12 });
                    }, Column);
                    this.netDataRow.bind(this)('已使用流量', this.formatBytes(this.usedBytes()), '#ff5252');
                    this.netDataRow.bind(this)('剩余流量', this.formatBytes(this.remainBytes()), '#2e7d32');
                    this.netDataRow.bind(this)('总流量', this.formatBytes(this.usedBytes() + this.remainBytes()), '#3f5f90');
                    Column.pop();
                    Column.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Button.createWithLabel('刷新');
                        Button.width('100%');
                        Button.height(44);
                        Button.fontSize(16);
                        Button.backgroundColor('#3f5f90');
                        Button.fontColor('#ffffff');
                        Button.margin({ top: 16 });
                        Button.onClick(() => {
                            this.loadInfo();
                            ToastUtil.show('正在获取校园网信息');
                        });
                    }, Button);
                    Button.pop();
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
            Row.padding({ left: 14, right: 14 });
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
            Text.create('校园网使用详情');
            Text.fontSize(17);
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor('#182431');
            Text.margin({ left: 12 });
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 顶部选项（替代 Tabs，避免 TabContent 垂直居中问题）
            Row.create();
            // 顶部选项（替代 Tabs，避免 TabContent 垂直居中问题）
            Row.width('100%');
            // 顶部选项（替代 Tabs，避免 TabContent 垂直居中问题）
            Row.padding({ left: 12, right: 12, top: 8, bottom: 4 });
            // 顶部选项（替代 Tabs，避免 TabContent 垂直居中问题）
            Row.backgroundColor('#ffffff');
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('当前登录');
            Text.fontSize(15);
            Text.fontColor(this.currentTabIndex === 0 ? '#ffffff' : '#182431');
            Text.fontWeight(this.currentTabIndex === 0 ? FontWeight.Bold : FontWeight.Normal);
            Text.padding({ left: 16, right: 16, top: 8, bottom: 8 });
            Text.backgroundColor(this.currentTabIndex === 0 ? '#3f5f90' : '#f7f7ff');
            Text.borderRadius(16);
            Text.onClick(() => {
                this.currentTabIndex = 0;
            });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('一站式账号');
            Text.fontSize(15);
            Text.fontColor(this.currentTabIndex === 1 ? '#ffffff' : '#182431');
            Text.fontWeight(this.currentTabIndex === 1 ? FontWeight.Bold : FontWeight.Normal);
            Text.padding({ left: 16, right: 16, top: 8, bottom: 8 });
            Text.backgroundColor(this.currentTabIndex === 1 ? '#3f5f90' : '#f7f7ff');
            Text.borderRadius(16);
            Text.margin({ left: 8 });
            Text.onClick(() => {
                this.currentTabIndex = 1;
            });
        }, Text);
        Text.pop();
        // 顶部选项（替代 Tabs，避免 TabContent 垂直居中问题）
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.currentTabIndex === 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.currentTab.bind(this)();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.usageTab.bind(this)();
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
        return "SchoolNet";
    }
}
registerNamedRoute(() => new SchoolNet(undefined, {}), "", { bundleName: "com.lqsy.xdyou", moduleName: "entry", pagePath: "pages/SchoolNet", pageFullPath: "entry/src/main/ets/pages/SchoolNet", integratedHsp: "false", moduleType: "followWithHap" });
