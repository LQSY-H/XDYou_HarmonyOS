if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface ClassPreviewCard4x4_Params {
    todayNames?: string[];
    todayTimes?: string[];
    todayRooms?: string[];
    todayCount?: number;
    tomorrowNames?: string[];
    tomorrowTimes?: string[];
    tomorrowRooms?: string[];
    tomorrowCount?: number;
    weekLabel?: string;
    dateLabel?: string;
    isEmpty?: boolean;
}
// ClassPreviewCard4x4.ets — 最近两天课程大卡片 4x4
let localStorage4x4 = new LocalStorage();
// 与应用首页 HOME_COURSE_COLORS 一致
const COLORS_4X4: string[] = [
    '#e15759', '#4e79a7', '#59a14f', '#edc948', '#f28e2b',
    '#76b7b2', '#b07aa1', '#3f5f90', '#d37295', '#9c755f'
];
class ClassPreviewCard4x4 extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: ClassPreviewCard4x4_Params) {
    }
    updateStateVars(params: ClassPreviewCard4x4_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__todayNames.purgeDependencyOnElmtId(rmElmtId);
        this.__todayTimes.purgeDependencyOnElmtId(rmElmtId);
        this.__todayRooms.purgeDependencyOnElmtId(rmElmtId);
        this.__todayCount.purgeDependencyOnElmtId(rmElmtId);
        this.__tomorrowNames.purgeDependencyOnElmtId(rmElmtId);
        this.__tomorrowTimes.purgeDependencyOnElmtId(rmElmtId);
        this.__tomorrowRooms.purgeDependencyOnElmtId(rmElmtId);
        this.__tomorrowCount.purgeDependencyOnElmtId(rmElmtId);
        this.__weekLabel.purgeDependencyOnElmtId(rmElmtId);
        this.__dateLabel.purgeDependencyOnElmtId(rmElmtId);
        this.__isEmpty.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__todayNames.aboutToBeDeleted();
        this.__todayTimes.aboutToBeDeleted();
        this.__todayRooms.aboutToBeDeleted();
        this.__todayCount.aboutToBeDeleted();
        this.__tomorrowNames.aboutToBeDeleted();
        this.__tomorrowTimes.aboutToBeDeleted();
        this.__tomorrowRooms.aboutToBeDeleted();
        this.__tomorrowCount.aboutToBeDeleted();
        this.__weekLabel.aboutToBeDeleted();
        this.__dateLabel.aboutToBeDeleted();
        this.__isEmpty.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __todayNames: ObservedPropertyAbstractPU<string[]> = this.createLocalStorageProp<string[]>('todayNames', [], "todayNames");
    get todayNames() {
        return this.__todayNames.get();
    }
    set todayNames(newValue: string[]) {
        this.__todayNames.set(newValue);
    }
    private __todayTimes: ObservedPropertyAbstractPU<string[]> = this.createLocalStorageProp<string[]>('todayTimes', [], "todayTimes");
    get todayTimes() {
        return this.__todayTimes.get();
    }
    set todayTimes(newValue: string[]) {
        this.__todayTimes.set(newValue);
    }
    private __todayRooms: ObservedPropertyAbstractPU<string[]> = this.createLocalStorageProp<string[]>('todayRooms', [], "todayRooms");
    get todayRooms() {
        return this.__todayRooms.get();
    }
    set todayRooms(newValue: string[]) {
        this.__todayRooms.set(newValue);
    }
    private __todayCount: ObservedPropertyAbstractPU<number> = this.createLocalStorageProp<number>('todayCount', 0, "todayCount");
    get todayCount() {
        return this.__todayCount.get();
    }
    set todayCount(newValue: number) {
        this.__todayCount.set(newValue);
    }
    private __tomorrowNames: ObservedPropertyAbstractPU<string[]> = this.createLocalStorageProp<string[]>('tomorrowNames', [], "tomorrowNames");
    get tomorrowNames() {
        return this.__tomorrowNames.get();
    }
    set tomorrowNames(newValue: string[]) {
        this.__tomorrowNames.set(newValue);
    }
    private __tomorrowTimes: ObservedPropertyAbstractPU<string[]> = this.createLocalStorageProp<string[]>('tomorrowTimes', [], "tomorrowTimes");
    get tomorrowTimes() {
        return this.__tomorrowTimes.get();
    }
    set tomorrowTimes(newValue: string[]) {
        this.__tomorrowTimes.set(newValue);
    }
    private __tomorrowRooms: ObservedPropertyAbstractPU<string[]> = this.createLocalStorageProp<string[]>('tomorrowRooms', [], "tomorrowRooms");
    get tomorrowRooms() {
        return this.__tomorrowRooms.get();
    }
    set tomorrowRooms(newValue: string[]) {
        this.__tomorrowRooms.set(newValue);
    }
    private __tomorrowCount: ObservedPropertyAbstractPU<number> = this.createLocalStorageProp<number>('tomorrowCount', 0, "tomorrowCount");
    get tomorrowCount() {
        return this.__tomorrowCount.get();
    }
    set tomorrowCount(newValue: number) {
        this.__tomorrowCount.set(newValue);
    }
    private __weekLabel: ObservedPropertyAbstractPU<string> = this.createLocalStorageProp<string>('weekLabel', '', "weekLabel");
    get weekLabel() {
        return this.__weekLabel.get();
    }
    set weekLabel(newValue: string) {
        this.__weekLabel.set(newValue);
    }
    private __dateLabel: ObservedPropertyAbstractPU<string> = this.createLocalStorageProp<string>('dateLabel', '', "dateLabel");
    get dateLabel() {
        return this.__dateLabel.get();
    }
    set dateLabel(newValue: string) {
        this.__dateLabel.set(newValue);
    }
    private __isEmpty: ObservedPropertyAbstractPU<boolean> = this.createLocalStorageProp<boolean>('isEmpty', true, "isEmpty");
    get isEmpty() {
        return this.__isEmpty.get();
    }
    set isEmpty(newValue: boolean) {
        this.__isEmpty.set(newValue);
    }
    private colorAt(idx: number): string {
        return COLORS_4X4[idx % COLORS_4X4.length];
    }
    private roomAt(idx: number, list: string[]): string {
        return idx < list.length ? list[idx] : '';
    }
    private timeAt(idx: number, list: string[]): string {
        return idx < list.length ? list[idx] : '';
    }
    CourseRow(color: string, name: string, room: string, time: string, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.width('100%');
            Row.height(36);
            Row.alignItems(VerticalAlign.Center);
            Row.backgroundColor('#' + '1A' + color.substring(1));
            Row.borderRadius(8);
            Row.margin({ bottom: 4 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.width(5);
            Row.height(30);
            Row.borderRadius(4);
            Row.backgroundColor(color);
            Row.margin({ left: 6, right: 6 });
        }, Row);
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.layoutWeight(1);
            Column.alignItems(HorizontalAlign.Start);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(name);
            Text.fontSize(11);
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor(color);
            Text.maxLines(1);
            Text.textOverflow({ overflow: TextOverflow.Ellipsis });
            Text.width('100%');
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (room.length > 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(room);
                        Text.fontSize(9);
                        Text.fontWeight(FontWeight.Medium);
                        Text.fontColor(color);
                        Text.maxLines(1);
                        Text.textOverflow({ overflow: TextOverflow.Ellipsis });
                        Text.width('100%');
                        Text.margin({ top: 1 });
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
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (time.length > 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(time);
                        Text.fontSize(9);
                        Text.fontWeight(FontWeight.Medium);
                        Text.fontColor(color);
                        Text.maxLines(2);
                        Text.textOverflow({ overflow: TextOverflow.Ellipsis });
                        Text.flexShrink(0);
                        Text.margin({ right: 6 });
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
    }
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.width('100%');
            Column.height('100%');
            Column.padding({ top: 8, left: 8, right: 8, bottom: 3 });
            Column.backgroundColor('#FFFFFF');
            Column.borderRadius(16);
            Column.onClick(() => {
                // 点击卡片跳转回 XDYou 应用
                postCardAction(this, {
                    action: 'router',
                    abilityName: 'EntryAbility',
                    params: { router: 'home' }
                });
            });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.isEmpty) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create();
                        Row.width('100%');
                        Row.alignItems(VerticalAlign.Center);
                        Row.margin({ bottom: 2 });
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Blank.create();
                    }, Blank);
                    Blank.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(this.dateLabel + ' · ' + this.weekLabel);
                        Text.fontSize(9);
                        Text.fontColor('#667085');
                        Text.maxLines(1);
                    }, Text);
                    Text.pop();
                    Row.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.width('100%');
                        Column.layoutWeight(1);
                        Column.justifyContent(FlexAlign.Center);
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('今天没有课了');
                        Text.fontSize(14);
                        Text.fontColor('#99A2AF');
                    }, Text);
                    Text.pop();
                    Column.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create();
                        Row.width('100%');
                        Row.layoutWeight(1);
                        Row.justifyContent(FlexAlign.SpaceBetween);
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.width('48%');
                        Column.height('100%');
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create();
                        Row.width('100%');
                        Row.alignItems(VerticalAlign.Center);
                        Row.margin({ bottom: 2 });
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('今天');
                        Text.fontSize(13);
                        Text.fontWeight(FontWeight.Bold);
                        Text.fontColor('#182431');
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(' ' + this.todayCount);
                        Text.fontSize(10);
                        Text.fontColor('#FFFFFF');
                        Text.backgroundColor('#3f5f90');
                        Text.height(16);
                        Text.borderRadius(8);
                        Text.textAlign(TextAlign.Center);
                        Text.padding({ left: 4, right: 4 });
                        Text.margin({ left: 4 });
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Blank.create();
                    }, Blank);
                    Blank.pop();
                    Row.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        If.create();
                        if (this.todayCount === 0) {
                            this.ifElseBranchUpdateFunction(0, () => {
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Text.create('今天没有课了');
                                    Text.fontSize(11);
                                    Text.fontColor('#99A2AF');
                                    Text.margin({ left: 8, top: 4 });
                                }, Text);
                                Text.pop();
                            });
                        }
                        else {
                            this.ifElseBranchUpdateFunction(1, () => {
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    List.create();
                                    List.width('100%');
                                    List.layoutWeight(1);
                                }, List);
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    ForEach.create();
                                    const forEachItemGenFunction = (_item, idx: number) => {
                                        const name = _item;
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
                                                this.CourseRow.bind(this)(this.colorAt(idx), name, this.roomAt(idx, ObservedObject.GetRawObject(this.todayRooms)), this.timeAt(idx, ObservedObject.GetRawObject(this.todayTimes)));
                                                ListItem.pop();
                                            };
                                            this.observeComponentCreation2(itemCreation2, ListItem);
                                            ListItem.pop();
                                        }
                                    };
                                    this.forEachUpdateFunction(elmtId, this.todayNames, forEachItemGenFunction, (name: string, idx: number): string => 'today' + name + idx, true, true);
                                }, ForEach);
                                ForEach.pop();
                                List.pop();
                            });
                        }
                    }, If);
                    If.pop();
                    Column.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.width('48%');
                        Column.height('100%');
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create();
                        Row.width('100%');
                        Row.alignItems(VerticalAlign.Center);
                        Row.margin({ bottom: 2 });
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('明天');
                        Text.fontSize(13);
                        Text.fontWeight(FontWeight.Bold);
                        Text.fontColor('#182431');
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(' ' + this.tomorrowCount);
                        Text.fontSize(10);
                        Text.fontColor('#FFFFFF');
                        Text.backgroundColor('#E91E63');
                        Text.height(16);
                        Text.borderRadius(8);
                        Text.textAlign(TextAlign.Center);
                        Text.padding({ left: 4, right: 4 });
                        Text.margin({ left: 4 });
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Blank.create();
                    }, Blank);
                    Blank.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(this.dateLabel + ' · ' + this.weekLabel);
                        Text.fontSize(9);
                        Text.fontColor('#667085');
                        Text.maxLines(1);
                        Text.textOverflow({ overflow: TextOverflow.Ellipsis });
                        Text.flexShrink(1);
                    }, Text);
                    Text.pop();
                    Row.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        If.create();
                        if (this.tomorrowCount === 0) {
                            this.ifElseBranchUpdateFunction(0, () => {
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Text.create('今天没有课了');
                                    Text.fontSize(11);
                                    Text.fontColor('#99A2AF');
                                    Text.margin({ left: 8, top: 4 });
                                }, Text);
                                Text.pop();
                            });
                        }
                        else {
                            this.ifElseBranchUpdateFunction(1, () => {
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    List.create();
                                    List.width('100%');
                                    List.layoutWeight(1);
                                }, List);
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    ForEach.create();
                                    const forEachItemGenFunction = (_item, idx: number) => {
                                        const name = _item;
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
                                                this.CourseRow.bind(this)(this.colorAt(idx), name, this.roomAt(idx, ObservedObject.GetRawObject(this.tomorrowRooms)), this.timeAt(idx, ObservedObject.GetRawObject(this.tomorrowTimes)));
                                                ListItem.pop();
                                            };
                                            this.observeComponentCreation2(itemCreation2, ListItem);
                                            ListItem.pop();
                                        }
                                    };
                                    this.forEachUpdateFunction(elmtId, this.tomorrowNames, forEachItemGenFunction, (name: string, idx: number): string => 'tomorrow' + name + idx, true, true);
                                }, ForEach);
                                ForEach.pop();
                                List.pop();
                            });
                        }
                    }, If);
                    If.pop();
                    Column.pop();
                    Row.pop();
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
        return "ClassPreviewCard4x4";
    }
}
ViewStackProcessor.StartGetAccessRecordingFor(ViewStackProcessor.AllocateNewElmetIdForNextComponent());
loadEtsCard(new ClassPreviewCard4x4(undefined, {}, localStorage4x4), "com.lqsy.xdyou/entry/ets/widgets/pages/ClassPreviewCard4x4");
ViewStackProcessor.StopGetAccessRecording();
