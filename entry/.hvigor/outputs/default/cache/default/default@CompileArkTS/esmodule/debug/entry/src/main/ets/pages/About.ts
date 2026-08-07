if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface About_Params {
    version?: string;
}
import router from "@ohos:router";
import type common from "@ohos:app.ability.common";
import { VersionService } from "@normalized:N&&&entry/src/main/ets/services/VersionService&";
import { ToastUtil } from "@normalized:N&&&entry/src/main/ets/common/utils/ToastUtil&";
class About extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__version = new ObservedPropertySimplePU('', this, "version");
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: About_Params) {
        if (params.version !== undefined) {
            this.version = params.version;
        }
    }
    updateStateVars(params: About_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__version.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__version.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __version: ObservedPropertySimplePU<string>;
    get version() {
        return this.__version.get();
    }
    set version(newValue: string) {
        this.__version.set(newValue);
    }
    aboutToAppear(): void {
        VersionService.getCurrentVersion().then((v: string) => {
            this.version = v;
        }).catch(() => {
            this.version = '1.0.0';
        });
    }
    private openLink(url: string): void {
        try {
            const ctx = this.getUIContext().getHostContext() as common.UIAbilityContext;
            if (ctx) {
                ctx.openLink(url);
            }
        }
        catch (e) {
            ToastUtil.show('无法打开链接');
        }
    }
    linkRow(title: string, subtitle: string, url: string, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.width('100%');
            Row.height(50);
            Row.padding({ left: 16, right: 16 });
            Row.backgroundColor('#f7f7ff');
            Row.onClick(() => {
                this.openLink(url);
            });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(title);
            Text.fontSize(15);
            Text.fontColor('#182431');
            Text.layoutWeight(1);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(subtitle);
            Text.fontSize(12);
            Text.fontColor('#667085');
            Text.margin({ right: 8 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('›');
            Text.fontSize(20);
            Text.fontColor('#CCCCCC');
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
            Text.create('关于软件');
            Text.fontSize(17);
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor('#182431');
            Text.margin({ left: 12 });
        }, Text);
        Text.pop();
        Row.pop();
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
            Column.width('100%');
            Column.alignItems(HorizontalAlign.Center);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Image.create({ "id": 16777361, "type": 20000, params: [], "bundleName": "com.lqsy.xdyou", "moduleName": "entry" });
            Image.width(72);
            Image.height(72);
            Image.borderRadius(16);
            Image.objectFit(ImageFit.Contain);
            Image.margin({ top: 30 });
        }, Image);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('XDYou');
            Text.fontSize(22);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor('#182431');
            Text.margin({ top: 10 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('版本 ' + this.version);
            Text.fontSize(13);
            Text.fontColor('#667085');
            Text.margin({ top: 4 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('西电校园助手 · HarmonyOS 原生版');
            Text.fontSize(12);
            Text.fontColor('#99A2AF');
            Text.margin({ top: 18, bottom: 24 });
        }, Text);
        Text.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.borderRadius(14);
            Column.clip(true);
            Column.margin({ left: 12, right: 12 });
        }, Column);
        this.linkRow.bind(this)('用户协议', '在线查看', 'https://github.com/');
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Divider.create();
            Divider.color('#E8E8E8');
            Divider.strokeWidth(0.5);
            Divider.margin({ left: 16, right: 16 });
        }, Divider);
        this.linkRow.bind(this)('隐私政策', '在线查看', 'https://github.com/');
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Divider.create();
            Divider.color('#E8E8E8');
            Divider.strokeWidth(0.5);
            Divider.margin({ left: 16, right: 16 });
        }, Divider);
        this.linkRow.bind(this)('检查更新', this.version, '');
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('代码移植自 Flutter 版 XDYou（Traintime PDA）\nMPL-2.0 开源协议');
            Text.fontSize(12);
            Text.fontColor('#99A2AF');
            Text.textAlign(TextAlign.Center);
            Text.margin({ top: 24 });
        }, Text);
        Text.pop();
        Column.pop();
        Scroll.pop();
        Column.pop();
    }
    rerender() {
        this.updateDirtyElements();
    }
    static getEntryName(): string {
        return "About";
    }
}
registerNamedRoute(() => new About(undefined, {}), "", { bundleName: "com.lqsy.xdyou", moduleName: "entry", pagePath: "pages/About", pageFullPath: "entry/src/main/ets/pages/About", integratedHsp: "false", moduleType: "followWithHap" });
