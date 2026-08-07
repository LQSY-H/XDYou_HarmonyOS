if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface RuisiTopics_Params {
    fid?: number;
    forumName?: string;
    topics?: Topic[];
    loading?: boolean;
    loadingMore?: boolean;
    errorText?: string;
    page?: number;
    totalPages?: number;
}
import router from "@ohos:router";
import { RuisiApiService } from "@normalized:N&&&entry/src/main/ets/services/RuisiApiService&";
import type { Topic } from '../services/RuisiModels';
import { ToastUtil } from "@normalized:N&&&entry/src/main/ets/common/utils/ToastUtil&";
class RuisiTopics extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__fid = new ObservedPropertySimplePU(0, this, "fid");
        this.__forumName = new ObservedPropertySimplePU('', this, "forumName");
        this.__topics = new ObservedPropertyObjectPU([], this, "topics");
        this.__loading = new ObservedPropertySimplePU(true, this, "loading");
        this.__loadingMore = new ObservedPropertySimplePU(false, this, "loadingMore");
        this.__errorText = new ObservedPropertySimplePU('', this, "errorText");
        this.__page = new ObservedPropertySimplePU(1, this, "page");
        this.__totalPages = new ObservedPropertySimplePU(1, this, "totalPages");
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: RuisiTopics_Params) {
        if (params.fid !== undefined) {
            this.fid = params.fid;
        }
        if (params.forumName !== undefined) {
            this.forumName = params.forumName;
        }
        if (params.topics !== undefined) {
            this.topics = params.topics;
        }
        if (params.loading !== undefined) {
            this.loading = params.loading;
        }
        if (params.loadingMore !== undefined) {
            this.loadingMore = params.loadingMore;
        }
        if (params.errorText !== undefined) {
            this.errorText = params.errorText;
        }
        if (params.page !== undefined) {
            this.page = params.page;
        }
        if (params.totalPages !== undefined) {
            this.totalPages = params.totalPages;
        }
    }
    updateStateVars(params: RuisiTopics_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__fid.purgeDependencyOnElmtId(rmElmtId);
        this.__forumName.purgeDependencyOnElmtId(rmElmtId);
        this.__topics.purgeDependencyOnElmtId(rmElmtId);
        this.__loading.purgeDependencyOnElmtId(rmElmtId);
        this.__loadingMore.purgeDependencyOnElmtId(rmElmtId);
        this.__errorText.purgeDependencyOnElmtId(rmElmtId);
        this.__page.purgeDependencyOnElmtId(rmElmtId);
        this.__totalPages.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__fid.aboutToBeDeleted();
        this.__forumName.aboutToBeDeleted();
        this.__topics.aboutToBeDeleted();
        this.__loading.aboutToBeDeleted();
        this.__loadingMore.aboutToBeDeleted();
        this.__errorText.aboutToBeDeleted();
        this.__page.aboutToBeDeleted();
        this.__totalPages.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __fid: ObservedPropertySimplePU<number>;
    get fid() {
        return this.__fid.get();
    }
    set fid(newValue: number) {
        this.__fid.set(newValue);
    }
    private __forumName: ObservedPropertySimplePU<string>;
    get forumName() {
        return this.__forumName.get();
    }
    set forumName(newValue: string) {
        this.__forumName.set(newValue);
    }
    private __topics: ObservedPropertyObjectPU<Topic[]>;
    get topics() {
        return this.__topics.get();
    }
    set topics(newValue: Topic[]) {
        this.__topics.set(newValue);
    }
    private __loading: ObservedPropertySimplePU<boolean>;
    get loading() {
        return this.__loading.get();
    }
    set loading(newValue: boolean) {
        this.__loading.set(newValue);
    }
    private __loadingMore: ObservedPropertySimplePU<boolean>;
    get loadingMore() {
        return this.__loadingMore.get();
    }
    set loadingMore(newValue: boolean) {
        this.__loadingMore.set(newValue);
    }
    private __errorText: ObservedPropertySimplePU<string>;
    get errorText() {
        return this.__errorText.get();
    }
    set errorText(newValue: string) {
        this.__errorText.set(newValue);
    }
    private __page: ObservedPropertySimplePU<number>;
    get page() {
        return this.__page.get();
    }
    set page(newValue: number) {
        this.__page.set(newValue);
    }
    private __totalPages: ObservedPropertySimplePU<number>;
    get totalPages() {
        return this.__totalPages.get();
    }
    set totalPages(newValue: number) {
        this.__totalPages.set(newValue);
    }
    aboutToAppear(): void {
        const params = router.getParams() as Record<string, Object>;
        if (params) {
            this.fid = (params['fid'] as number) || 0;
            this.forumName = (params['name'] as string) || '论坛';
        }
        this.loadData(true);
    }
    private async loadData(refresh: boolean): Promise<void> {
        if (refresh) {
            this.loading = true;
            this.errorText = '';
            this.page = 1;
        }
        else {
            this.loadingMore = true;
        }
        try {
            const result = await RuisiApiService.getInstance().getTopicList(this.fid, this.page);
            this.totalPages = result.totalPages;
            if (refresh) {
                this.topics = result.topics;
            }
            else {
                this.topics = this.topics.concat(result.topics);
            }
            if (this.topics.length === 0) {
                this.errorText = '该板块暂无主题';
            }
        }
        catch (e) {
            this.errorText = '加载失败，请检查网络或稍后重试';
        }
        this.loading = false;
        this.loadingMore = false;
    }
    private loadMore(): void {
        if (this.page < this.totalPages && !this.loadingMore && !this.loading) {
            this.page++;
            this.loadData(false);
        }
    }
    topicRow(topic: Topic, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.alignItems(HorizontalAlign.Start);
            Column.width('100%');
            Column.padding(14);
            Column.backgroundColor('#f7f7ff');
            Column.borderRadius(12);
            Column.onClick(() => {
                router.pushUrl({
                    url: 'pages/RuisiDetail',
                    params: { tid: topic.tid, title: topic.title }
                });
            });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.width('100%');
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (topic.isStick) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('顶');
                        Text.fontSize(10);
                        Text.fontColor('#ffffff');
                        Text.backgroundColor('#e15759');
                        Text.padding({ left: 5, right: 5, top: 1, bottom: 1 });
                        Text.borderRadius(4);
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
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(topic.title);
            Text.fontSize(15);
            Text.fontWeight(topic.isStick ? FontWeight.Medium : FontWeight.Normal);
            Text.fontColor('#182431');
            Text.layoutWeight(1);
            Text.maxLines(2);
            Text.textOverflow({ overflow: TextOverflow.Ellipsis });
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.width('100%');
            Row.margin({ top: 6 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(topic.author);
            Text.fontSize(12);
            Text.fontColor('#667085');
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Blank.create();
        }, Blank);
        Blank.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('回 ' + topic.replies.toString() + ' · 看 ' + topic.views.toString());
            Text.fontSize(12);
            Text.fontColor('#99A2AF');
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(' · ' + topic.lastReplyTime);
            Text.fontSize(12);
            Text.fontColor('#99A2AF');
            Text.margin({ left: 6 });
        }, Text);
        Text.pop();
        Row.pop();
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
            Text.create(this.forumName);
            Text.fontSize(17);
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor('#182431');
            Text.margin({ left: 12 });
            Text.maxLines(1);
            Text.textOverflow({ overflow: TextOverflow.Ellipsis });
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
                this.loadData(true);
                ToastUtil.show('正在刷新...');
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
                        Text.create('正在加载主题...');
                        Text.fontSize(13);
                        Text.fontColor('#667085');
                        Text.margin({ top: 10 });
                    }, Text);
                    Text.pop();
                    Column.pop();
                });
            }
            else if (this.errorText.length > 0 && this.topics.length === 0) {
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
                            this.loadData(true);
                        });
                    }, Button);
                    Button.pop();
                    Column.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(2, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        List.create();
                        List.width('100%');
                        List.layoutWeight(1);
                        List.scrollBar(BarState.Off);
                    }, List);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        ForEach.create();
                        const forEachItemGenFunction = _item => {
                            const topic = _item;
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
                                    ListItem.margin({ left: 12, right: 12, top: 8 });
                                };
                                const deepRenderFunction = (elmtId, isInitialRender) => {
                                    itemCreation(elmtId, isInitialRender);
                                    this.topicRow.bind(this)(topic);
                                    ListItem.pop();
                                };
                                this.observeComponentCreation2(itemCreation2, ListItem);
                                ListItem.pop();
                            }
                        };
                        this.forEachUpdateFunction(elmtId, this.topics, forEachItemGenFunction, (topic: Topic) => topic.tid.toString(), false, false);
                    }, ForEach);
                    ForEach.pop();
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
                                Row.justifyContent(FlexAlign.Center);
                                Row.padding({ top: 12, bottom: 20 });
                            }, Row);
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                If.create();
                                if (this.loadingMore) {
                                    this.ifElseBranchUpdateFunction(0, () => {
                                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                                            LoadingProgress.create();
                                            LoadingProgress.width(20);
                                            LoadingProgress.height(20);
                                            LoadingProgress.color('#3f5f90');
                                        }, LoadingProgress);
                                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                                            Text.create('加载中...');
                                            Text.fontSize(13);
                                            Text.fontColor('#667085');
                                            Text.margin({ left: 8 });
                                        }, Text);
                                        Text.pop();
                                    });
                                }
                                else if (this.page < this.totalPages) {
                                    this.ifElseBranchUpdateFunction(1, () => {
                                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                                            Text.create('加载更多');
                                            Text.fontSize(14);
                                            Text.fontColor('#3f5f90');
                                            Text.onClick(() => {
                                                this.loadMore();
                                            });
                                        }, Text);
                                        Text.pop();
                                    });
                                }
                                else {
                                    this.ifElseBranchUpdateFunction(2, () => {
                                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                                            Text.create('没有更多了');
                                            Text.fontSize(12);
                                            Text.fontColor('#99A2AF');
                                        }, Text);
                                        Text.pop();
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
                    List.pop();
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
        return "RuisiTopics";
    }
}
registerNamedRoute(() => new RuisiTopics(undefined, {}), "", { bundleName: "com.lqsy.xdyou", moduleName: "entry", pagePath: "pages/RuisiTopics", pageFullPath: "entry/src/main/ets/pages/RuisiTopics", integratedHsp: "false", moduleType: "followWithHap" });
