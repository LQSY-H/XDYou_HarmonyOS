if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface WebPage_Params {
    controller?: webview.WebviewController;
    url?: string;
    title?: string;
}
import router from "@ohos:router";
import webview from "@ohos:web.webview";
class WebPage extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.controller = new webview.WebviewController();
        this.__url = new ObservedPropertySimplePU('', this, "url");
        this.__title = new ObservedPropertySimplePU('', this, "title");
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: WebPage_Params) {
        if (params.controller !== undefined) {
            this.controller = params.controller;
        }
        if (params.url !== undefined) {
            this.url = params.url;
        }
        if (params.title !== undefined) {
            this.title = params.title;
        }
    }
    updateStateVars(params: WebPage_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__url.purgeDependencyOnElmtId(rmElmtId);
        this.__title.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__url.aboutToBeDeleted();
        this.__title.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private controller: webview.WebviewController;
    private __url: ObservedPropertySimplePU<string>;
    get url() {
        return this.__url.get();
    }
    set url(newValue: string) {
        this.__url.set(newValue);
    }
    private __title: ObservedPropertySimplePU<string>;
    get title() {
        return this.__title.get();
    }
    set title(newValue: string) {
        this.__title.set(newValue);
    }
    aboutToAppear(): void {
        const params = router.getParams() as Record<string, Object>;
        if (params) {
            this.url = (params['url'] as string) || '';
            this.title = (params['title'] as string) || '';
        }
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
            Text.create(this.title.length > 0 ? this.title : 'XDYou');
            Text.fontSize(17);
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor('#182431');
            Text.margin({ left: 12 });
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.url.length > 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Web.create({ src: this.url, controller: this.controller });
                        Web.width('100%');
                        Web.layoutWeight(1);
                        Web.javaScriptAccess(true);
                        Web.domStorageAccess(true);
                    }, Web);
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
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
        return "WebPage";
    }
}
registerNamedRoute(() => new WebPage(undefined, {}), "", { bundleName: "com.lqsy.xdyou", moduleName: "entry", pagePath: "pages/WebPage", pageFullPath: "entry/src/main/ets/pages/WebPage", integratedHsp: "false", moduleType: "followWithHap" });
