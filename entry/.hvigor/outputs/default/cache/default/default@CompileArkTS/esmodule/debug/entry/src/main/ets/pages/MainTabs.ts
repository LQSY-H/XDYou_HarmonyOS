if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface MainTabs_Params {
    currentIndex?: number;
    showRuisiTab?: boolean;
    prevShowRuisi?: boolean;
    tabs?: TabEntry[];
}
import type common from "@ohos:app.ability.common";
import Home from "@normalized:N&&&entry/src/main/ets/pages/Home&";
import Toolbox from "@normalized:N&&&entry/src/main/ets/pages/Toolbox&";
import Settings from "@normalized:N&&&entry/src/main/ets/pages/Settings&";
import RuisiForum from "@normalized:N&&&entry/src/main/ets/pages/RuisiForum&";
import Pig from "@normalized:N&&&entry/src/main/ets/pages/Pig&";
import { PreferenceUtil } from "@normalized:N&&&entry/src/main/ets/common/database/PreferenceUtil&";
class TabEntry {
    title: string = '';
    icon: Resource = { "id": 16777358, "type": 20000, params: [], "bundleName": "com.lqsy.xdyou", "moduleName": "entry" };
    selectedIcon: Resource = { "id": 16777338, "type": 20000, params: [], "bundleName": "com.lqsy.xdyou", "moduleName": "entry" };
    constructor(title: string, icon: Resource, selectedIcon: Resource) {
        this.title = title;
        this.icon = icon;
        this.selectedIcon = selectedIcon;
    }
}
class MainTabs extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__currentIndex = new ObservedPropertySimplePU(0, this, "currentIndex");
        this.__showRuisiTab = this.createStorageLink('show_ruisi_tab', true, "showRuisiTab");
        this.prevShowRuisi = true;
        this.tabs = [
            new TabEntry('校园信息', { "id": 16777358, "type": 20000, params: [], "bundleName": "com.lqsy.xdyou", "moduleName": "entry" }, { "id": 16777338, "type": 20000, params: [], "bundleName": "com.lqsy.xdyou", "moduleName": "entry" }),
            new TabEntry('睿思论坛', { "id": 16777356, "type": 20000, params: [], "bundleName": "com.lqsy.xdyou", "moduleName": "entry" }, { "id": 16777337, "type": 20000, params: [], "bundleName": "com.lqsy.xdyou", "moduleName": "entry" }),
            new TabEntry('其他功能', { "id": 16777384, "type": 20000, params: [], "bundleName": "com.lqsy.xdyou", "moduleName": "entry" }, { "id": 16777343, "type": 20000, params: [], "bundleName": "com.lqsy.xdyou", "moduleName": "entry" }),
            new TabEntry('猪图鉴赏', { "id": 16777370, "type": 20000, params: [], "bundleName": "com.lqsy.xdyou", "moduleName": "entry" }, { "id": 16777340, "type": 20000, params: [], "bundleName": "com.lqsy.xdyou", "moduleName": "entry" }),
            new TabEntry('设置', { "id": 16777362, "type": 20000, params: [], "bundleName": "com.lqsy.xdyou", "moduleName": "entry" }, { "id": 16777339, "type": 20000, params: [], "bundleName": "com.lqsy.xdyou", "moduleName": "entry" })
        ];
        this.setInitiallyProvidedValue(params);
        this.declareWatch("showRuisiTab", this.onRuisiTabChange);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: MainTabs_Params) {
        if (params.currentIndex !== undefined) {
            this.currentIndex = params.currentIndex;
        }
        if (params.prevShowRuisi !== undefined) {
            this.prevShowRuisi = params.prevShowRuisi;
        }
        if (params.tabs !== undefined) {
            this.tabs = params.tabs;
        }
    }
    updateStateVars(params: MainTabs_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__currentIndex.purgeDependencyOnElmtId(rmElmtId);
        this.__showRuisiTab.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__currentIndex.aboutToBeDeleted();
        this.__showRuisiTab.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __currentIndex: ObservedPropertySimplePU<number>;
    get currentIndex() {
        return this.__currentIndex.get();
    }
    set currentIndex(newValue: number) {
        this.__currentIndex.set(newValue);
    }
    // 是否在底部展示睿思论坛（默认开启，可在设置页关闭）
    private __showRuisiTab: ObservedPropertyAbstractPU<boolean>;
    get showRuisiTab() {
        return this.__showRuisiTab.get();
    }
    set showRuisiTab(newValue: boolean) {
        this.__showRuisiTab.set(newValue);
    }
    private prevShowRuisi: boolean;
    private tabs: TabEntry[];
    aboutToAppear(): void {
        AppStorage.setOrCreate('show_ruisi_tab', PreferenceUtil.getBool('show_ruisi_tab', true));
        this.prevShowRuisi = this.showRuisiTab;
    }
    // 睿思论坛开关变化时，把当前索引映射到新 tab 布局中的正确位置：
    // 有论坛 [校园0, 睿思1, 其他2, 猪图3, 设置4]
    // 无论坛 [校园0, 其他1, 猪图2, 设置3]
    onRuisiTabChange(): void {
        const nowShow: boolean = this.showRuisiTab;
        if (nowShow && !this.prevShowRuisi) {
            // 从“无”到“有”：睿思插入到索引1，其后索引 +1
            if (this.currentIndex >= 1) {
                this.currentIndex += 1;
            }
        }
        else if (!nowShow && this.prevShowRuisi) {
            // 从“有”到“无”：睿思移除，其后索引 -1
            if (this.currentIndex > 1) {
                this.currentIndex -= 1;
            }
        }
        this.prevShowRuisi = nowShow;
    }
    onBackPress(): boolean {
        const ctx = this.getUIContext().getHostContext() as common.UIAbilityContext;
        if (ctx) {
            ctx.terminateSelf();
        }
        return true;
    }
    tabBuilder(item: TabEntry, index: number, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.justifyContent(FlexAlign.Center);
            Column.width('100%');
            Column.height('100%');
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Image.create(this.currentIndex === index ? item.selectedIcon : item.icon);
            Image.width(24);
            Image.height(24);
            Image.objectFit(ImageFit.Contain);
        }, Image);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(item.title);
            Text.fontSize(11);
            Text.fontColor(this.currentIndex === index ? '#3f5f90' : '#6B6B6B');
            Text.fontWeight(this.currentIndex === index ? FontWeight.Medium : FontWeight.Normal);
            Text.margin({ top: 4 });
        }, Text);
        Text.pop();
        Column.pop();
    }
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Tabs.create({ barPosition: BarPosition.End, index: this.currentIndex });
            Tabs.width('100%');
            Tabs.height('100%');
            Tabs.barMode(BarMode.Fixed);
            Tabs.barHeight(58);
            Tabs.backgroundColor('#ffffff');
            Tabs.onChange((index: number) => {
                this.currentIndex = index;
            });
        }, Tabs);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            TabContent.create(() => {
                {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        if (isInitialRender) {
                            let componentCall = new Home(this, {}, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/MainTabs.ets", line: 92, col: 9 });
                            ViewPU.create(componentCall);
                            let paramsLambda = () => {
                                return {};
                            };
                            componentCall.paramsGenerator_ = paramsLambda;
                        }
                        else {
                            this.updateStateVarsOfChildByElmtId(elmtId, {});
                        }
                    }, { name: "Home" });
                }
            });
            TabContent.tabBar({ builder: () => {
                    this.tabBuilder.call(this, this.tabs[0], 0);
                } });
        }, TabContent);
        TabContent.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.showRuisiTab) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        TabContent.create(() => {
                            {
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    if (isInitialRender) {
                                        let componentCall = new RuisiForum(this, {}, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/MainTabs.ets", line: 98, col: 11 });
                                        ViewPU.create(componentCall);
                                        let paramsLambda = () => {
                                            return {};
                                        };
                                        componentCall.paramsGenerator_ = paramsLambda;
                                    }
                                    else {
                                        this.updateStateVarsOfChildByElmtId(elmtId, {});
                                    }
                                }, { name: "RuisiForum" });
                            }
                        });
                        TabContent.tabBar({ builder: () => {
                                this.tabBuilder.call(this, this.tabs[1], 1);
                            } });
                    }, TabContent);
                    TabContent.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            TabContent.create(() => {
                {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        if (isInitialRender) {
                            let componentCall = new Toolbox(this, {}, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/MainTabs.ets", line: 104, col: 9 });
                            ViewPU.create(componentCall);
                            let paramsLambda = () => {
                                return {};
                            };
                            componentCall.paramsGenerator_ = paramsLambda;
                        }
                        else {
                            this.updateStateVarsOfChildByElmtId(elmtId, {});
                        }
                    }, { name: "Toolbox" });
                }
            });
            TabContent.tabBar({ builder: () => {
                    this.tabBuilder.call(this, this.tabs[2], this.showRuisiTab ? 2 : 1);
                } });
        }, TabContent);
        TabContent.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            TabContent.create(() => {
                {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        if (isInitialRender) {
                            let componentCall = new Pig(this, {}, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/MainTabs.ets", line: 109, col: 9 });
                            ViewPU.create(componentCall);
                            let paramsLambda = () => {
                                return {};
                            };
                            componentCall.paramsGenerator_ = paramsLambda;
                        }
                        else {
                            this.updateStateVarsOfChildByElmtId(elmtId, {});
                        }
                    }, { name: "Pig" });
                }
            });
            TabContent.tabBar({ builder: () => {
                    this.tabBuilder.call(this, this.tabs[3], this.showRuisiTab ? 3 : 2);
                } });
        }, TabContent);
        TabContent.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            TabContent.create(() => {
                {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        if (isInitialRender) {
                            let componentCall = new Settings(this, {}, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/MainTabs.ets", line: 114, col: 9 });
                            ViewPU.create(componentCall);
                            let paramsLambda = () => {
                                return {};
                            };
                            componentCall.paramsGenerator_ = paramsLambda;
                        }
                        else {
                            this.updateStateVarsOfChildByElmtId(elmtId, {});
                        }
                    }, { name: "Settings" });
                }
            });
            TabContent.tabBar({ builder: () => {
                    this.tabBuilder.call(this, this.tabs[4], this.showRuisiTab ? 4 : 3);
                } });
        }, TabContent);
        TabContent.pop();
        Tabs.pop();
    }
    rerender() {
        this.updateDirtyElements();
    }
    static getEntryName(): string {
        return "MainTabs";
    }
}
registerNamedRoute(() => new MainTabs(undefined, {}), "", { bundleName: "com.lqsy.xdyou", moduleName: "entry", pagePath: "pages/MainTabs", pageFullPath: "entry/src/main/ets/pages/MainTabs", integratedHsp: "false", moduleType: "followWithHap" });
