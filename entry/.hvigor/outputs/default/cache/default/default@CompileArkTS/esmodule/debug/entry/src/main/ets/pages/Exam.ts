if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface Exam_Params {
    notFinished?: ExamItemModel[];
    finished?: ExamItemModel[];
    notArranged?: ExamItemModel[];
    loading?: boolean;
    errorText?: string;
    showNoArranged?: boolean;
}
import router from "@ohos:router";
import { ExamService } from "@normalized:N&&&entry/src/main/ets/services/ExamService&";
import { SemesterUtil } from "@normalized:N&&&entry/src/main/ets/services/EhallService&";
import type { ExamItemModel } from '../services/Models';
import { ToastUtil } from "@normalized:N&&&entry/src/main/ets/common/utils/ToastUtil&";
class Exam extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__notFinished = new ObservedPropertyObjectPU([], this, "notFinished");
        this.__finished = new ObservedPropertyObjectPU([], this, "finished");
        this.__notArranged = new ObservedPropertyObjectPU([], this, "notArranged");
        this.__loading = new ObservedPropertySimplePU(true, this, "loading");
        this.__errorText = new ObservedPropertySimplePU('', this, "errorText");
        this.__showNoArranged = new ObservedPropertySimplePU(false, this, "showNoArranged");
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: Exam_Params) {
        if (params.notFinished !== undefined) {
            this.notFinished = params.notFinished;
        }
        if (params.finished !== undefined) {
            this.finished = params.finished;
        }
        if (params.notArranged !== undefined) {
            this.notArranged = params.notArranged;
        }
        if (params.loading !== undefined) {
            this.loading = params.loading;
        }
        if (params.errorText !== undefined) {
            this.errorText = params.errorText;
        }
        if (params.showNoArranged !== undefined) {
            this.showNoArranged = params.showNoArranged;
        }
    }
    updateStateVars(params: Exam_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__notFinished.purgeDependencyOnElmtId(rmElmtId);
        this.__finished.purgeDependencyOnElmtId(rmElmtId);
        this.__notArranged.purgeDependencyOnElmtId(rmElmtId);
        this.__loading.purgeDependencyOnElmtId(rmElmtId);
        this.__errorText.purgeDependencyOnElmtId(rmElmtId);
        this.__showNoArranged.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__notFinished.aboutToBeDeleted();
        this.__finished.aboutToBeDeleted();
        this.__notArranged.aboutToBeDeleted();
        this.__loading.aboutToBeDeleted();
        this.__errorText.aboutToBeDeleted();
        this.__showNoArranged.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __notFinished: ObservedPropertyObjectPU<ExamItemModel[]>;
    get notFinished() {
        return this.__notFinished.get();
    }
    set notFinished(newValue: ExamItemModel[]) {
        this.__notFinished.set(newValue);
    }
    private __finished: ObservedPropertyObjectPU<ExamItemModel[]>;
    get finished() {
        return this.__finished.get();
    }
    set finished(newValue: ExamItemModel[]) {
        this.__finished.set(newValue);
    }
    private __notArranged: ObservedPropertyObjectPU<ExamItemModel[]>;
    get notArranged() {
        return this.__notArranged.get();
    }
    set notArranged(newValue: ExamItemModel[]) {
        this.__notArranged.set(newValue);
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
    private __showNoArranged: ObservedPropertySimplePU<boolean>;
    get showNoArranged() {
        return this.__showNoArranged.get();
    }
    set showNoArranged(newValue: boolean) {
        this.__showNoArranged.set(newValue);
    }
    aboutToAppear(): void {
        this.loadData();
    }
    private examTime(item: ExamItemModel): number {
        const raw: string = item.kssjms.length >= 10 ? item.kssjms : item.ksrq;
        if (raw.length < 10) {
            return 0;
        }
        const t: number = Date.parse(raw.substring(0, 10) + 'T00:00:00');
        return isNaN(t) ? 0 : t;
    }
    private async loadData(): Promise<void> {
        this.loading = true;
        this.errorText = '';
        try {
            const semCode: string = SemesterUtil.getCurrentSemesterCode();
            const body: string = await ExamService.getInstance().getExamSchedule(semCode);
            const all: ExamItemModel[] = ExamService.parseExamSchedule(body);
            const now: number = Date.now();
            const noArr: ExamItemModel[] = [];
            const notFin: ExamItemModel[] = [];
            const fin: ExamItemModel[] = [];
            for (const e of all) {
                if (e.ksrq.length === 0 && e.kssjms.length === 0) {
                    noArr.push(e);
                    continue;
                }
                const t: number = this.examTime(e);
                if (t > 0 && t < now) {
                    fin.push(e);
                }
                else {
                    notFin.push(e);
                }
            }
            const byTime = (a: ExamItemModel, b: ExamItemModel): number => this.examTime(a) - this.examTime(b);
            notFin.sort(byTime);
            fin.sort(byTime);
            this.notFinished = notFin;
            this.finished = fin;
            this.notArranged = noArr;
        }
        catch (e) {
            this.errorText = '加载失败，请检查网络或登录状态';
        }
        this.loading = false;
    }
    timelineDot(filled: boolean, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (filled) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Circle.create();
                        Circle.width(12);
                        Circle.height(12);
                        Circle.fill('#3f5f90');
                        Circle.margin({ left: 10, right: 12 });
                    }, Circle);
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create();
                        Row.width(12);
                        Row.height(12);
                        Row.margin({ left: 10, right: 12 });
                    }, Row);
                    Row.pop();
                });
            }
        }, If);
        If.pop();
    }
    sectionTitle(title: string, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.width('100%');
            Row.padding({ top: 8, bottom: 4 });
        }, Row);
        this.timelineDot.bind(this)(true);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(title);
            Text.fontSize(17);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor('#3f5f90');
        }, Text);
        Text.pop();
        Row.pop();
    }
    examCard(item: ExamItemModel, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.width('100%');
            Column.backgroundColor('#ffffff');
            Column.borderRadius(12);
            Column.clip(true);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.width('100%');
            Row.padding({ left: 16, right: 16, top: 14, bottom: 8 });
            Row.backgroundColor('#3f5f90');
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(item.kcm);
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
            if (item.ksmc.length > 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(item.ksmc);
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
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.width('100%');
            Row.padding({ left: 16, right: 16, top: 10 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Image.create({ "id": 16777383, "type": 20000, params: [], "bundleName": "com.lqsy.xdyou", "moduleName": "entry" });
            Image.width(18);
            Image.height(18);
            Image.margin({ right: 4 });
        }, Image);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(item.kssjms.length > 0 ? item.kssjms : item.ksrq);
            Text.fontSize(13);
            Text.fontColor('#444444');
            Text.layoutWeight(1);
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.width('100%');
            Row.padding({ left: 16, right: 8, top: 6, bottom: 12 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Image.create({ "id": 16777371, "type": 20000, params: [], "bundleName": "com.lqsy.xdyou", "moduleName": "entry" });
            Image.width(18);
            Image.height(18);
            Image.margin({ right: 4 });
        }, Image);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(item.jasmc.length > 0 ? item.jasmc : '待定');
            Text.fontSize(13);
            Text.fontColor('#444444');
            Text.layoutWeight(1);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (item.zw.length > 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Image.create({ "id": 16777379, "type": 20000, params: [], "bundleName": "com.lqsy.xdyou", "moduleName": "entry" });
                        Image.width(18);
                        Image.height(18);
                        Image.margin({ right: 4 });
                    }, Image);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(item.zw);
                        Text.fontSize(13);
                        Text.fontColor('#444444');
                        Text.margin({ right: 8 });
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
        Column.pop();
    }
    emptyCard(text: string, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(text);
            Text.fontSize(20);
            Text.fontColor('#3f5f90');
            Text.textAlign(TextAlign.Center);
            Text.width('100%');
            Text.padding(14);
            Text.backgroundColor('#1A3f5f90');
            Text.borderRadius(12);
        }, Text);
        Text.pop();
    }
    noArrangedDialog(parent = null) {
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
            Row.margin({ bottom: 12 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('目前无安排考试的科目');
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
                this.showNoArranged = false;
            });
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.notArranged.length === 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('目前所有科目均已安排考试');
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
                        ForEach.create();
                        const forEachItemGenFunction = _item => {
                            const item = _item;
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Text.create(item.kcm);
                                Text.fontSize(14);
                                Text.fontColor('#182431');
                                Text.width('100%');
                                Text.padding({ left: 12, right: 12, top: 10, bottom: 10 });
                                Text.backgroundColor('#f7f7ff');
                                Text.borderRadius(8);
                                Text.margin({ bottom: 6 });
                            }, Text);
                            Text.pop();
                        };
                        this.forEachUpdateFunction(elmtId, this.notArranged, forEachItemGenFunction, (item: ExamItemModel) => item.kcm, false, false);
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
            Text.create('考试安排');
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
            Image.create({ "id": 16777355, "type": 20000, params: [], "bundleName": "com.lqsy.xdyou", "moduleName": "entry" });
            Image.width(22);
            Image.height(22);
            Image.objectFit(ImageFit.Contain);
            Image.margin({ right: 14 });
            Image.onClick(() => {
                this.showNoArranged = true;
            });
        }, Image);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Image.create({ "id": 16777376, "type": 20000, params: [], "bundleName": "com.lqsy.xdyou", "moduleName": "entry" });
            Image.width(22);
            Image.height(22);
            Image.objectFit(ImageFit.Contain);
            Image.margin({ right: 14 });
            Image.onClick(() => {
                this.loadData();
                ToastUtil.show('正在获取最新考试安排');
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
                        Text.create('正在获取最新考试安排');
                        Text.fontSize(13);
                        Text.fontColor('#667085');
                        Text.margin({ top: 10 });
                    }, Text);
                    Text.pop();
                    Column.pop();
                });
            }
            else if (this.errorText.length > 0 &&
                this.notFinished.length === 0 && this.finished.length === 0) {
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
            else if (this.notFinished.length === 0 && this.finished.length === 0) {
                this.ifElseBranchUpdateFunction(2, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.width('100%');
                        Column.layoutWeight(1);
                        Column.justifyContent(FlexAlign.Center);
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('目前没有考试安排');
                        Text.fontSize(14);
                        Text.fontColor('#667085');
                    }, Text);
                    Text.pop();
                    Column.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(3, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Scroll.create();
                        Scroll.width('100%');
                        Scroll.layoutWeight(1);
                        Scroll.scrollBar(BarState.Off);
                    }, Scroll);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Stack.create({ alignContent: Alignment.TopStart });
                        Stack.width('100%');
                    }, Stack);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create();
                        Row.width(2);
                        Row.height('100%');
                        Row.backgroundColor('#E3E6EB');
                        Row.margin({ left: 15 });
                    }, Row);
                    Row.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.width('100%');
                    }, Column);
                    this.sectionTitle.bind(this)('未完成考试');
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        If.create();
                        if (this.notFinished.length === 0) {
                            this.ifElseBranchUpdateFunction(0, () => {
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Row.create();
                                    Row.width('100%');
                                    Row.padding({ top: 4, bottom: 4 });
                                }, Row);
                                this.timelineDot.bind(this)(false);
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Column.create();
                                    Column.layoutWeight(1);
                                    Column.margin({ right: 12 });
                                }, Column);
                                this.emptyCard.bind(this)('所有考试全部完成');
                                Column.pop();
                                Row.pop();
                            });
                        }
                        else {
                            this.ifElseBranchUpdateFunction(1, () => {
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    ForEach.create();
                                    const forEachItemGenFunction = _item => {
                                        const item = _item;
                                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                                            Row.create();
                                            Row.width('100%');
                                            Row.padding({ top: 4, bottom: 4 });
                                        }, Row);
                                        this.timelineDot.bind(this)(false);
                                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                                            Column.create();
                                            Column.layoutWeight(1);
                                            Column.margin({ right: 12 });
                                        }, Column);
                                        this.examCard.bind(this)(item);
                                        Column.pop();
                                        Row.pop();
                                    };
                                    this.forEachUpdateFunction(elmtId, this.notFinished, forEachItemGenFunction, (item: ExamItemModel) => item.kcm + item.ksrq + 'n', false, false);
                                }, ForEach);
                                ForEach.pop();
                            });
                        }
                    }, If);
                    If.pop();
                    this.sectionTitle.bind(this)('已完成考试');
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        If.create();
                        if (this.finished.length === 0) {
                            this.ifElseBranchUpdateFunction(0, () => {
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Row.create();
                                    Row.width('100%');
                                    Row.padding({ top: 4, bottom: 20 });
                                }, Row);
                                this.timelineDot.bind(this)(false);
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Column.create();
                                    Column.layoutWeight(1);
                                    Column.margin({ right: 12 });
                                }, Column);
                                this.emptyCard.bind(this)('一门还没考呢');
                                Column.pop();
                                Row.pop();
                            });
                        }
                        else {
                            this.ifElseBranchUpdateFunction(1, () => {
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    ForEach.create();
                                    const forEachItemGenFunction = _item => {
                                        const item = _item;
                                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                                            Row.create();
                                            Row.width('100%');
                                            Row.padding({ top: 4, bottom: 4 });
                                        }, Row);
                                        this.timelineDot.bind(this)(false);
                                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                                            Column.create();
                                            Column.layoutWeight(1);
                                            Column.margin({ right: 12 });
                                        }, Column);
                                        this.examCard.bind(this)(item);
                                        Column.pop();
                                        Row.pop();
                                    };
                                    this.forEachUpdateFunction(elmtId, this.finished, forEachItemGenFunction, (item: ExamItemModel) => item.kcm + item.ksrq + 'f', false, false);
                                }, ForEach);
                                ForEach.pop();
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
                    Stack.pop();
                    Scroll.pop();
                });
            }
        }, If);
        If.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.showNoArranged) {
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
                            this.showNoArranged = false;
                        });
                    }, Column);
                    Column.pop();
                    this.noArrangedDialog.bind(this)();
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
        return "Exam";
    }
}
registerNamedRoute(() => new Exam(undefined, {}), "", { bundleName: "com.lqsy.xdyou", moduleName: "entry", pagePath: "pages/Exam", pageFullPath: "entry/src/main/ets/pages/Exam", integratedHsp: "false", moduleType: "followWithHap" });
