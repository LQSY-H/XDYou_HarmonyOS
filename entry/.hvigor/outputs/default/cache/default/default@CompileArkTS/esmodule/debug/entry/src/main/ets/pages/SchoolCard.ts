if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface SchoolCard_Params {
    records?: PaidRecord[];
    loading?: boolean;
    errorText?: string;
    startDate?: string;
    endDate?: string;
    summary?: string;
    showRangeDialog?: boolean;
    pickerStart?: Date;
    pickerEnd?: Date;
    service?: SchoolCardService;
}
import router from "@ohos:router";
import { SchoolCardService } from "@normalized:N&&&entry/src/main/ets/services/SchoolCardService&";
import type { PaidRecord } from "@normalized:N&&&entry/src/main/ets/services/SchoolCardService&";
import { ToastUtil } from "@normalized:N&&&entry/src/main/ets/common/utils/ToastUtil&";
class SchoolCard extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__records = new ObservedPropertyObjectPU([], this, "records");
        this.__loading = new ObservedPropertySimplePU(true, this, "loading");
        this.__errorText = new ObservedPropertySimplePU('', this, "errorText");
        this.__startDate = new ObservedPropertySimplePU('', this, "startDate");
        this.__endDate = new ObservedPropertySimplePU('', this, "endDate");
        this.__summary = new ObservedPropertySimplePU('', this, "summary");
        this.__showRangeDialog = new ObservedPropertySimplePU(false, this, "showRangeDialog");
        this.__pickerStart = new ObservedPropertyObjectPU(new Date(), this, "pickerStart");
        this.__pickerEnd = new ObservedPropertyObjectPU(new Date(), this, "pickerEnd");
        this.service = SchoolCardService.getInstance();
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: SchoolCard_Params) {
        if (params.records !== undefined) {
            this.records = params.records;
        }
        if (params.loading !== undefined) {
            this.loading = params.loading;
        }
        if (params.errorText !== undefined) {
            this.errorText = params.errorText;
        }
        if (params.startDate !== undefined) {
            this.startDate = params.startDate;
        }
        if (params.endDate !== undefined) {
            this.endDate = params.endDate;
        }
        if (params.summary !== undefined) {
            this.summary = params.summary;
        }
        if (params.showRangeDialog !== undefined) {
            this.showRangeDialog = params.showRangeDialog;
        }
        if (params.pickerStart !== undefined) {
            this.pickerStart = params.pickerStart;
        }
        if (params.pickerEnd !== undefined) {
            this.pickerEnd = params.pickerEnd;
        }
        if (params.service !== undefined) {
            this.service = params.service;
        }
    }
    updateStateVars(params: SchoolCard_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__records.purgeDependencyOnElmtId(rmElmtId);
        this.__loading.purgeDependencyOnElmtId(rmElmtId);
        this.__errorText.purgeDependencyOnElmtId(rmElmtId);
        this.__startDate.purgeDependencyOnElmtId(rmElmtId);
        this.__endDate.purgeDependencyOnElmtId(rmElmtId);
        this.__summary.purgeDependencyOnElmtId(rmElmtId);
        this.__showRangeDialog.purgeDependencyOnElmtId(rmElmtId);
        this.__pickerStart.purgeDependencyOnElmtId(rmElmtId);
        this.__pickerEnd.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__records.aboutToBeDeleted();
        this.__loading.aboutToBeDeleted();
        this.__errorText.aboutToBeDeleted();
        this.__startDate.aboutToBeDeleted();
        this.__endDate.aboutToBeDeleted();
        this.__summary.aboutToBeDeleted();
        this.__showRangeDialog.aboutToBeDeleted();
        this.__pickerStart.aboutToBeDeleted();
        this.__pickerEnd.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __records: ObservedPropertyObjectPU<PaidRecord[]>;
    get records() {
        return this.__records.get();
    }
    set records(newValue: PaidRecord[]) {
        this.__records.set(newValue);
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
    private __startDate: ObservedPropertySimplePU<string>;
    get startDate() {
        return this.__startDate.get();
    }
    set startDate(newValue: string) {
        this.__startDate.set(newValue);
    }
    private __endDate: ObservedPropertySimplePU<string>;
    get endDate() {
        return this.__endDate.get();
    }
    set endDate(newValue: string) {
        this.__endDate.set(newValue);
    }
    private __summary: ObservedPropertySimplePU<string>;
    get summary() {
        return this.__summary.get();
    }
    set summary(newValue: string) {
        this.__summary.set(newValue);
    }
    private __showRangeDialog: ObservedPropertySimplePU<boolean>;
    get showRangeDialog() {
        return this.__showRangeDialog.get();
    }
    set showRangeDialog(newValue: boolean) {
        this.__showRangeDialog.set(newValue);
    }
    private __pickerStart: ObservedPropertyObjectPU<Date>;
    get pickerStart() {
        return this.__pickerStart.get();
    }
    set pickerStart(newValue: Date) {
        this.__pickerStart.set(newValue);
    }
    private __pickerEnd: ObservedPropertyObjectPU<Date>;
    get pickerEnd() {
        return this.__pickerEnd.get();
    }
    set pickerEnd(newValue: Date) {
        this.__pickerEnd.set(newValue);
    }
    private service: SchoolCardService;
    aboutToAppear(): void {
        const now: Date = new Date();
        const first: Date = new Date(now.getFullYear(), now.getMonth(), 1);
        this.startDate = this.dateStr(first);
        this.endDate = this.dateStr(now);
        this.pickerStart = first;
        this.pickerEnd = now;
        this.loadData();
    }
    private dateStr(d: Date): string {
        const m: string = (d.getMonth() + 1) < 10 ? '0' + (d.getMonth() + 1).toString() : (d.getMonth() + 1).toString();
        const day: string = d.getDate() < 10 ? '0' + d.getDate().toString() : d.getDate().toString();
        return d.getFullYear().toString() + '-' + m + '-' + day;
    }
    private async loadData(): Promise<void> {
        this.loading = true;
        this.errorText = '';
        try {
            this.records = await this.service.getPaidRecords(this.startDate, this.endDate);
            let sum: number = 0;
            for (const r of this.records) {
                const n: number = parseFloat(r.money);
                if (!isNaN(n)) {
                    sum += n;
                }
            }
            if (sum < 0) {
                this.summary = '支出 ' + (sum * -1).toFixed(2) + ' 元';
            }
            else {
                this.summary = '收入 ' + sum.toFixed(2) + ' 元';
            }
        }
        catch (e) {
            this.errorText = '加载失败，请检查网络或登录状态';
        }
        this.loading = false;
    }
    private openRangeDialog(): void {
        this.pickerStart = new Date(this.startDate + 'T00:00:00');
        this.pickerEnd = new Date(this.endDate + 'T00:00:00');
        this.showRangeDialog = true;
    }
    private confirmRange(): void {
        if (this.pickerStart.getTime() > this.pickerEnd.getTime()) {
            ToastUtil.show('开始日期不能晚于结束日期');
            return;
        }
        this.startDate = this.dateStr(this.pickerStart);
        this.endDate = this.dateStr(this.pickerEnd);
        this.showRangeDialog = false;
        this.loadData();
    }
    datePicker(label: string, selected: Date, onChange: (d: DatePickerResult) => void, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.width('100%');
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(label);
            Text.fontSize(14);
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor('#3f5f90');
            Text.width('100%');
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            DatePicker.create({
                start: new Date(2020, 0, 1),
                end: new Date(2035, 11, 31),
                selected: selected
            });
            DatePicker.height(120);
            DatePicker.width('100%');
            DatePicker.onChange((value: DatePickerResult) => {
                onChange(value);
            });
        }, DatePicker);
        DatePicker.pop();
        Column.pop();
    }
    rangeDialog(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.width('86%');
            Column.padding(20);
            Column.backgroundColor('#ffffff');
            Column.borderRadius(16);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('选择日期');
            Text.fontSize(16);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor('#182431');
        }, Text);
        Text.pop();
        this.datePicker.bind(this)('开始日期', ObservedObject.GetRawObject(this.pickerStart), (v: DatePickerResult) => {
            this.pickerStart = new Date(v.year ?? 2020, (v.month ?? 1) - 1, v.day ?? 1);
        });
        this.datePicker.bind(this)('结束日期', ObservedObject.GetRawObject(this.pickerEnd), (v: DatePickerResult) => {
            this.pickerEnd = new Date(v.year ?? 2020, (v.month ?? 1) - 1, v.day ?? 1);
        });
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
                this.showRangeDialog = false;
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
                this.confirmRange();
            });
        }, Button);
        Button.pop();
        Row.pop();
        Column.pop();
    }
    tableHeader(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.width('100%');
            Row.padding({ top: 10, bottom: 10 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('商户名称');
            Text.fontSize(15);
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor('#182431');
            Text.textAlign(TextAlign.Center);
            Text.layoutWeight(3);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('金额');
            Text.fontSize(15);
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor('#182431');
            Text.textAlign(TextAlign.Center);
            Text.layoutWeight(2);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('时间(共' + this.summary + ')');
            Text.fontSize(15);
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor('#182431');
            Text.textAlign(TextAlign.Center);
            Text.layoutWeight(4);
        }, Text);
        Text.pop();
        Row.pop();
    }
    recordRow(item: PaidRecord, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.width('100%');
            Row.padding({ top: 10, bottom: 10 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(item.place);
            Text.fontSize(14);
            Text.fontColor('#182431');
            Text.textAlign(TextAlign.Center);
            Text.layoutWeight(3);
            Text.maxLines(1);
            Text.textOverflow({ overflow: TextOverflow.Ellipsis });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(item.money);
            Text.fontSize(14);
            Text.fontColor('#182431');
            Text.textAlign(TextAlign.Center);
            Text.layoutWeight(2);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(item.date);
            Text.fontSize(14);
            Text.fontColor('#182431');
            Text.textAlign(TextAlign.Center);
            Text.layoutWeight(4);
        }, Text);
        Text.pop();
        Row.pop();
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
            Text.create('校园卡流水信息');
            Text.fontSize(17);
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor('#182431');
            Text.margin({ left: 12 });
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel('选择日期：从 ' + this.startDate + ' 到 ' + this.endDate);
            Button.width('100%');
            Button.height(42);
            Button.fontSize(14);
            Button.backgroundColor('#f7f7ff');
            Button.fontColor('#3f5f90');
            Button.margin({ left: 16, right: 16, top: 8 });
            Button.onClick(() => {
                this.openRangeDialog();
            });
        }, Button);
        Button.pop();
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
                        LoadingProgress.width(32);
                        LoadingProgress.height(32);
                        LoadingProgress.color('#3f5f90');
                    }, LoadingProgress);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('正在获取流水...');
                        Text.fontSize(13);
                        Text.fontColor('#667085');
                        Text.margin({ top: 10 });
                    }, Text);
                    Text.pop();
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
                            this.loadData();
                        });
                    }, Button);
                    Button.pop();
                    Column.pop();
                });
            }
            else if (this.records.length === 0) {
                this.ifElseBranchUpdateFunction(2, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.width('100%');
                        Column.layoutWeight(1);
                        Column.justifyContent(FlexAlign.Center);
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('未查询到记录，请修改日期后重试');
                        Text.fontSize(14);
                        Text.fontColor('#667085');
                        Text.textAlign(TextAlign.Center);
                        Text.padding({ left: 20, right: 20 });
                    }, Text);
                    Text.pop();
                    Column.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(3, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.width('100%');
                        Column.layoutWeight(1);
                        Column.padding({ left: 8, right: 8 });
                    }, Column);
                    this.tableHeader.bind(this)();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Divider.create();
                        Divider.color('#E8E8E8');
                        Divider.strokeWidth(1);
                    }, Divider);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        List.create();
                        List.width('100%');
                        List.layoutWeight(1);
                        List.scrollBar(BarState.Off);
                        List.divider({ strokeWidth: 1, color: '#E8E8E8' });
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
                                    this.recordRow.bind(this)(item);
                                    ListItem.pop();
                                };
                                this.observeComponentCreation2(itemCreation2, ListItem);
                                ListItem.pop();
                            }
                        };
                        this.forEachUpdateFunction(elmtId, this.records, forEachItemGenFunction, (item: PaidRecord) => item.date + item.place + item.money, false, false);
                    }, ForEach);
                    ForEach.pop();
                    List.pop();
                    Column.pop();
                });
            }
        }, If);
        If.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.showRangeDialog) {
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
                            this.showRangeDialog = false;
                        });
                    }, Column);
                    Column.pop();
                    this.rangeDialog.bind(this)();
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
        return "SchoolCard";
    }
}
registerNamedRoute(() => new SchoolCard(undefined, {}), "", { bundleName: "com.lqsy.xdyou", moduleName: "entry", pagePath: "pages/SchoolCard", pageFullPath: "entry/src/main/ets/pages/SchoolCard", integratedHsp: "false", moduleType: "followWithHap" });
