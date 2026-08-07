if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface Index_Params {
}
import router from "@ohos:router";
import { PreferenceUtil } from "@normalized:N&&&entry/src/main/ets/common/database/PreferenceUtil&";
import hilog from "@ohos:hilog";
class Index extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: Index_Params) {
    }
    updateStateVars(params: Index_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
    }
    aboutToBeDeleted() {
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    aboutToAppear(): void {
        this.route();
    }
    private async route(): Promise<void> {
        // 等待偏好存储初始化完成（EntryAbility 异步 init），避免误判登录态
        let tries: number = 0;
        while (!PreferenceUtil.isInitialized() && tries < 20) {
            await new Promise<void>((resolve) => setTimeout(resolve, 100));
            tries++;
        }
        if (!PreferenceUtil.isInitialized()) {
            try {
                await PreferenceUtil.init(getContext(this));
            }
            catch (e) {
            }
        }
        const loggedIn: boolean = PreferenceUtil.getBool('is_logged_in', false) ||
            PreferenceUtil.getBool('is_guest', false);
        hilog.info(0x0000, 'Index', 'route decision loggedIn=%{public}s', loggedIn.toString());
        try {
            if (loggedIn) {
                await this.getUIContext().getRouter().replaceUrl({ url: 'pages/MainTabs' });
            }
            else {
                await this.getUIContext().getRouter().replaceUrl({ url: 'pages/Login' });
            }
        }
        catch (e) {
            hilog.error(0x0000, 'Index', 'route failed: %{public}s', JSON.stringify(e));
            router.replaceUrl({ url: loggedIn ? 'pages/MainTabs' : 'pages/Login' });
        }
    }
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.width('100%');
            Column.height('100%');
            Column.justifyContent(FlexAlign.Center);
            Column.backgroundColor('#fefefe');
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Image.create({ "id": 16777361, "type": 20000, params: [], "bundleName": "com.lqsy.xdyou", "moduleName": "entry" });
            Image.width(84);
            Image.height(84);
            Image.borderRadius(18);
            Image.objectFit(ImageFit.Contain);
        }, Image);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create({ "id": 16777216, "type": 10003, params: [], "bundleName": "com.lqsy.xdyou", "moduleName": "entry" });
            Text.fontSize(26);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor('#3f5f90');
            Text.margin({ top: 14 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            LoadingProgress.create();
            LoadingProgress.width(36);
            LoadingProgress.height(36);
            LoadingProgress.color('#3f5f90');
            LoadingProgress.margin({ top: 24 });
        }, LoadingProgress);
        Column.pop();
    }
    rerender() {
        this.updateDirtyElements();
    }
    static getEntryName(): string {
        return "Index";
    }
}
registerNamedRoute(() => new Index(undefined, {}), "", { bundleName: "com.lqsy.xdyou", moduleName: "entry", pagePath: "pages/Index", pageFullPath: "entry/src/main/ets/pages/Index", integratedHsp: "false", moduleType: "followWithHap" });
