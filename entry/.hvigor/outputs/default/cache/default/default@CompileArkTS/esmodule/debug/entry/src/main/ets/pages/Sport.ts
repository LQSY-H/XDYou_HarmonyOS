if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface Sport_Params {
    currentTabIndex?: number;
    score?: SportScore | null;
    classes?: SportClassItem[];
    loadingScore?: boolean;
    loadingClass?: boolean;
    errorText?: string;
    hasPwd?: boolean;
}
import router from "@ohos:router";
import { SportService } from "@normalized:N&&&entry/src/main/ets/services/SportService&";
import type { SportScore, SportScoreOfYear, SportItem, SportClassItem } from "@normalized:N&&&entry/src/main/ets/services/SportService&";
import { PreferenceUtil } from "@normalized:N&&&entry/src/main/ets/common/database/PreferenceUtil&";
class Sport extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__currentTabIndex = new ObservedPropertySimplePU(0, this, "currentTabIndex");
        this.__score = new ObservedPropertyObjectPU(null, this, "score");
        this.__classes = new ObservedPropertyObjectPU([], this, "classes");
        this.__loadingScore = new ObservedPropertySimplePU(true, this, "loadingScore");
        this.__loadingClass = new ObservedPropertySimplePU(true, this, "loadingClass");
        this.__errorText = new ObservedPropertySimplePU('', this, "errorText");
        this.__hasPwd = new ObservedPropertySimplePU(false, this, "hasPwd");
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: Sport_Params) {
        if (params.currentTabIndex !== undefined) {
            this.currentTabIndex = params.currentTabIndex;
        }
        if (params.score !== undefined) {
            this.score = params.score;
        }
        if (params.classes !== undefined) {
            this.classes = params.classes;
        }
        if (params.loadingScore !== undefined) {
            this.loadingScore = params.loadingScore;
        }
        if (params.loadingClass !== undefined) {
            this.loadingClass = params.loadingClass;
        }
        if (params.errorText !== undefined) {
            this.errorText = params.errorText;
        }
        if (params.hasPwd !== undefined) {
            this.hasPwd = params.hasPwd;
        }
    }
    updateStateVars(params: Sport_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__currentTabIndex.purgeDependencyOnElmtId(rmElmtId);
        this.__score.purgeDependencyOnElmtId(rmElmtId);
        this.__classes.purgeDependencyOnElmtId(rmElmtId);
        this.__loadingScore.purgeDependencyOnElmtId(rmElmtId);
        this.__loadingClass.purgeDependencyOnElmtId(rmElmtId);
        this.__errorText.purgeDependencyOnElmtId(rmElmtId);
        this.__hasPwd.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__currentTabIndex.aboutToBeDeleted();
        this.__score.aboutToBeDeleted();
        this.__classes.aboutToBeDeleted();
        this.__loadingScore.aboutToBeDeleted();
        this.__loadingClass.aboutToBeDeleted();
        this.__errorText.aboutToBeDeleted();
        this.__hasPwd.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __currentTabIndex: ObservedPropertySimplePU<number>;
    get currentTabIndex() {
        return this.__currentTabIndex.get();
    }
    set currentTabIndex(newValue: number) {
        this.__currentTabIndex.set(newValue);
    }
    private __score: ObservedPropertyObjectPU<SportScore | null>;
    get score() {
        return this.__score.get();
    }
    set score(newValue: SportScore | null) {
        this.__score.set(newValue);
    }
    private __classes: ObservedPropertyObjectPU<SportClassItem[]>;
    get classes() {
        return this.__classes.get();
    }
    set classes(newValue: SportClassItem[]) {
        this.__classes.set(newValue);
    }
    private __loadingScore: ObservedPropertySimplePU<boolean>;
    get loadingScore() {
        return this.__loadingScore.get();
    }
    set loadingScore(newValue: boolean) {
        this.__loadingScore.set(newValue);
    }
    private __loadingClass: ObservedPropertySimplePU<boolean>;
    get loadingClass() {
        return this.__loadingClass.get();
    }
    set loadingClass(newValue: boolean) {
        this.__loadingClass.set(newValue);
    }
    private __errorText: ObservedPropertySimplePU<string>;
    get errorText() {
        return this.__errorText.get();
    }
    set errorText(newValue: string) {
        this.__errorText.set(newValue);
    }
    private __hasPwd: ObservedPropertySimplePU<boolean>;
    get hasPwd() {
        return this.__hasPwd.get();
    }
    set hasPwd(newValue: boolean) {
        this.__hasPwd.set(newValue);
    }
    aboutToAppear(): void {
        this.hasPwd = PreferenceUtil.getBool('sport_pwd_set', false) ||
            PreferenceUtil.getString('sport_password').length > 0;
        this.loadScore();
        this.loadClass();
    }
    private async loadScore(): Promise<void> {
        this.loadingScore = true;
        this.errorText = '';
        if (!this.hasPwd) {
            this.errorText = '请先在设置中填写体育系统密码';
            this.loadingScore = false;
            return;
        }
        try {
            const service: SportService = SportService.getInstance();
            await service.login(false);
            this.score = await service.getScore();
        }
        catch (e) {
            this.errorText = String(e);
        }
        this.loadingScore = false;
    }
    private async loadClass(): Promise<void> {
        this.loadingClass = true;
        if (!this.hasPwd) {
            this.loadingClass = false;
            return;
        }
        try {
            const service: SportService = SportService.getInstance();
            await service.login(false);
            this.classes = await service.getClass();
        }
        catch (e) {
            this.classes = [];
        }
        this.loadingClass = false;
    }
    private qualified(rank: string): boolean {
        return rank.indexOf('不') < 0;
    }
    private qualColor(rank: string): string {
        return this.qualified(rank) ? '#2e7d32' : '#c62828';
    }
    private badgeColor(rank: string): string {
        return this.qualified(rank) ? '#1B5E20' : '#B71C1C';
    }
    private chipBg(color: string): string {
        return '#' + '4D' + color.substring(1);
    }
    private unitOf(item: SportItem): string {
        const raw: string = item.actualScore;
        if (raw.indexOf('/') >= 0) {
            const parts: string[] = raw.split('/');
            return parts[0] + 'cm/' + parts[1] + 'kg';
        }
        let unit: string = item.examUnit;
        if (unit.indexOf('.') >= 0) {
            unit = unit.substring(0, unit.indexOf('.'));
        }
        return raw + unit;
    }
    // ==================== 体测成绩 ====================
    totalCard(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.score !== null) {
                this.ifElseBranchUpdateFunction(0, () => {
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
                        Text.create('四年总分');
                        Text.fontSize(14);
                        Text.fontWeight(FontWeight.Bold);
                        Text.fontColor('#ffffff');
                        Text.layoutWeight(1);
                    }, Text);
                    Text.pop();
                    Row.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.width('100%');
                        Column.padding({ left: 16, right: 16, top: 2, bottom: 12 });
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create();
                        Row.width('100%');
                        Row.padding({ top: 8, bottom: 8 });
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create();
                        Row.layoutWeight(1);
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('总分');
                        Text.fontSize(11);
                        Text.fontColor('#444444');
                        Text.margin({ right: 6 });
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(this.score.total);
                        Text.fontSize(13);
                        Text.fontWeight(FontWeight.Bold);
                        Text.fontColor(this.qualColor(this.score.rank));
                        Text.padding({ left: 12, right: 12, top: 6, bottom: 6 });
                        Text.backgroundColor(this.chipBg(this.qualColor(this.score.rank)));
                        Text.borderRadius(6);
                    }, Text);
                    Text.pop();
                    Row.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create();
                        Row.layoutWeight(1);
                        Row.justifyContent(FlexAlign.End);
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('等级');
                        Text.fontSize(11);
                        Text.fontColor('#444444');
                        Text.margin({ right: 6 });
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(this.score.rank);
                        Text.fontSize(13);
                        Text.fontWeight(FontWeight.Bold);
                        Text.fontColor(this.qualColor(this.score.rank));
                        Text.padding({ left: 12, right: 12, top: 6, bottom: 6 });
                        Text.backgroundColor(this.chipBg(this.qualColor(this.score.rank)));
                        Text.borderRadius(6);
                    }, Text);
                    Text.pop();
                    Row.pop();
                    Row.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Divider.create();
                        Divider.color('#E8E8E8');
                        Divider.strokeWidth(0.5);
                        Divider.margin({ left: 0, right: 0 });
                    }, Divider);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(this.score.detail.split('\\')[0]);
                        Text.fontSize(12);
                        Text.fontColor('#444444');
                        Text.textAlign(TextAlign.Center);
                        Text.width('100%');
                        Text.padding({ top: 4, bottom: 4 });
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
    }
    yearScoreCard(year: SportScoreOfYear, parent = null) {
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
            Text.create(year.year + ' 第' + year.gradeType);
            Text.fontSize(14);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor('#ffffff');
            Text.maxLines(1);
            Text.textOverflow({ overflow: TextOverflow.Ellipsis });
            Text.layoutWeight(1);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('总分：');
            Text.fontSize(11);
            Text.fontColor('#ffffff');
            Text.margin({ left: 8 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(year.totalScore);
            Text.fontSize(13);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor('#ffffff');
            Text.padding({ left: 12, right: 12, top: 6, bottom: 6 });
            Text.backgroundColor(this.badgeColor(year.rank));
            Text.borderRadius(6);
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.width('100%');
            Column.padding({ left: 16, right: 16, top: 8, bottom: 12 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (year.details.length > 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create();
                        Row.width('100%');
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('项目');
                        Text.fontSize(13);
                        Text.fontColor('#444444');
                        Text.layoutWeight(1.2);
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('数据');
                        Text.fontSize(13);
                        Text.fontColor('#444444');
                        Text.layoutWeight(1.4);
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('分数');
                        Text.fontSize(13);
                        Text.fontColor('#444444');
                        Text.layoutWeight(0.8);
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('及格');
                        Text.fontSize(13);
                        Text.fontColor('#444444');
                        Text.layoutWeight(0.4);
                        Text.textAlign(TextAlign.End);
                    }, Text);
                    Text.pop();
                    Row.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Divider.create();
                        Divider.color('#E8E8E8');
                        Divider.strokeWidth(0.5);
                    }, Divider);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        ForEach.create();
                        const forEachItemGenFunction = _item => {
                            const item = _item;
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Row.create();
                                Row.width('100%');
                                Row.padding({ top: 5, bottom: 5 });
                            }, Row);
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Text.create(item.examName);
                                Text.fontSize(13);
                                Text.fontColor('#182431');
                                Text.layoutWeight(1.2);
                            }, Text);
                            Text.pop();
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Text.create(this.unitOf(item));
                                Text.fontSize(13);
                                Text.fontColor('#182431');
                                Text.layoutWeight(1.4);
                            }, Text);
                            Text.pop();
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Text.create(item.score.toString() + '分');
                                Text.fontSize(13);
                                Text.fontColor('#182431');
                                Text.layoutWeight(0.8);
                            }, Text);
                            Text.pop();
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Text.create(item.score >= 60 ? '✓' : '✕');
                                Text.fontSize(14);
                                Text.fontColor(item.score >= 60 ? '#2e7d32' : '#c62828');
                                Text.layoutWeight(0.4);
                                Text.textAlign(TextAlign.End);
                            }, Text);
                            Text.pop();
                            Row.pop();
                        };
                        this.forEachUpdateFunction(elmtId, year.details, forEachItemGenFunction, (item: SportItem) => item.examName + year.year, false, false);
                    }, ForEach);
                    ForEach.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(year.moreInfo);
                        Text.fontSize(13);
                        Text.fontColor('#444444');
                        Text.width('100%');
                        Text.padding({ top: 6, bottom: 6 });
                    }, Text);
                    Text.pop();
                });
            }
        }, If);
        If.pop();
        Column.pop();
        Column.pop();
    }
    scoreTab(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.width('100%');
            Column.layoutWeight(1);
            Column.justifyContent(FlexAlign.Start);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.loadingScore) {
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
                        Text.create('正在获取体测成绩...');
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
                        Column.padding({ top: 40 });
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(this.errorText);
                        Text.fontSize(14);
                        Text.fontColor('#667085');
                        Text.textAlign(TextAlign.Center);
                        Text.margin({ left: 24, right: 24 });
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
                            this.loadScore();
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
                        Column.margin({ left: 12, right: 12, top: 8 });
                    }, Column);
                    this.totalCard.bind(this)();
                    Column.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        If.create();
                        if (this.score !== null) {
                            this.ifElseBranchUpdateFunction(0, () => {
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    ForEach.create();
                                    const forEachItemGenFunction = _item => {
                                        const year = _item;
                                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                                            Column.create();
                                            Column.margin({ left: 12, right: 12, top: 8 });
                                        }, Column);
                                        this.yearScoreCard.bind(this)(year);
                                        Column.pop();
                                    };
                                    this.forEachUpdateFunction(elmtId, this.score.list, forEachItemGenFunction, (year: SportScoreOfYear) => year.year, false, false);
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
    // ==================== 课程信息 ====================
    classCard(item: SportClassItem, parent = null) {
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
            Text.create(item.termToShow);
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
            if (item.score.search(/[0-9]/) >= 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(item.score);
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
            Column.create();
            Column.width('100%');
            Column.padding({ left: 16, right: 16 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.width('100%');
            Row.padding({ top: 8, bottom: 4 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Image.create({ "id": 16777383, "type": 20000, params: [], "bundleName": "com.lqsy.xdyou", "moduleName": "entry" });
            Image.width(16);
            Image.height(16);
            Image.margin({ right: 4 });
        }, Image);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('周' + (item.week === 7 ? '日' : '一二三四五六'.charAt(item.week - 1)) +
                ' 第' + item.start.toString() + '节到第' + item.stop.toString() + '节');
            Text.fontSize(13);
            Text.fontColor('#444444');
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.width('100%');
            Row.padding({ top: 4, bottom: 12 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Image.create({ "id": 16777336, "type": 20000, params: [], "bundleName": "com.lqsy.xdyou", "moduleName": "entry" });
            Image.width(16);
            Image.height(16);
            Image.margin({ right: 4 });
        }, Image);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(item.teacher);
            Text.fontSize(13);
            Text.fontColor('#444444');
            Text.layoutWeight(1);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Image.create({ "id": 16777371, "type": 20000, params: [], "bundleName": "com.lqsy.xdyou", "moduleName": "entry" });
            Image.width(16);
            Image.height(16);
            Image.margin({ right: 4 });
        }, Image);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(item.place.length > 0 ? item.place : '待定');
            Text.fontSize(13);
            Text.fontColor('#444444');
        }, Text);
        Text.pop();
        Row.pop();
        Column.pop();
        Column.pop();
    }
    classTab(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.width('100%');
            Column.layoutWeight(1);
            Column.justifyContent(FlexAlign.Start);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.loadingClass) {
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
                        Text.create('正在获取课程信息...');
                        Text.fontSize(13);
                        Text.fontColor('#667085');
                        Text.margin({ top: 10 });
                    }, Text);
                    Text.pop();
                    Column.pop();
                });
            }
            else if (this.classes.length === 0) {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.width('100%');
                        Column.padding({ top: 40 });
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('未查询到课程信息');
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
                            this.loadClass();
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
                        ForEach.create();
                        const forEachItemGenFunction = _item => {
                            const item = _item;
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Column.create();
                                Column.margin({ left: 12, right: 12, top: 8 });
                            }, Column);
                            this.classCard.bind(this)(item);
                            Column.pop();
                        };
                        this.forEachUpdateFunction(elmtId, this.classes, forEachItemGenFunction, (item: SportClassItem) => item.term + item.name + item.start.toString(), false, false);
                    }, ForEach);
                    ForEach.pop();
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
    tabBarBuilder(title: string, index: number, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(title);
            Text.fontSize(15);
            Text.fontColor(this.currentTabIndex === index ? '#3f5f90' : '#667085');
            Text.fontWeight(this.currentTabIndex === index ? FontWeight.Bold : FontWeight.Normal);
            Text.padding({ left: 20, right: 20, top: 10, bottom: 10 });
        }, Text);
        Text.pop();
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
            Text.create('体育查询');
            Text.fontSize(17);
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor('#182431');
            Text.margin({ left: 12 });
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Tabs.create({ barPosition: BarPosition.Start, index: this.currentTabIndex });
            Tabs.width('100%');
            Tabs.layoutWeight(1);
            Tabs.barMode(BarMode.Fixed);
            Tabs.onChange((index: number) => {
                this.currentTabIndex = index;
            });
        }, Tabs);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            TabContent.create(() => {
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Column.create();
                    Column.width('100%');
                    Column.height('100%');
                }, Column);
                this.scoreTab.bind(this)();
                Column.pop();
            });
            TabContent.tabBar({ builder: () => {
                    this.tabBarBuilder.call(this, '体测成绩', 0);
                } });
        }, TabContent);
        TabContent.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            TabContent.create(() => {
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Column.create();
                    Column.width('100%');
                    Column.height('100%');
                }, Column);
                this.classTab.bind(this)();
                Column.pop();
            });
            TabContent.tabBar({ builder: () => {
                    this.tabBarBuilder.call(this, '课程信息', 1);
                } });
        }, TabContent);
        TabContent.pop();
        Tabs.pop();
        Column.pop();
    }
    rerender() {
        this.updateDirtyElements();
    }
    static getEntryName(): string {
        return "Sport";
    }
}
registerNamedRoute(() => new Sport(undefined, {}), "", { bundleName: "com.lqsy.xdyou", moduleName: "entry", pagePath: "pages/Sport", pageFullPath: "entry/src/main/ets/pages/Sport", integratedHsp: "false", moduleType: "followWithHap" });
