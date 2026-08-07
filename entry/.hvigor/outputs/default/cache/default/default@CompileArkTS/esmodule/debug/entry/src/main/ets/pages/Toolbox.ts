if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface Toolbox_Params {
    entries?: ToolEntry[];
}
import router from "@ohos:router";
import { CasLoginService } from "@normalized:N&&&entry/src/main/ets/services/CasLoginService&";
class ToolEntry {
    title: string = '';
    description: string = '';
    icon: Resource = { "id": 16777365, "type": 20000, params: [], "bundleName": "com.lqsy.xdyou", "moduleName": "entry" };
    url: string = '';
    constructor(title: string, description: string, icon: Resource, url: string) {
        this.title = title;
        this.description = description;
        this.icon = icon;
        this.url = url;
    }
}
export default class Toolbox extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.entries = [
            new ToolEntry('缴费平台', '线上一键缴纳水电费用', { "id": 16777354, "type": 20000, params: [], "bundleName": "com.lqsy.xdyou", "moduleName": "entry" }, 'https://xxcapp.xidian.edu.cn/uc/api/oauth/index?redirect=https://ignypt.xidian.edu.cn/revenueH5/login?opcode=MPAY&appid=200260318155520600&state=1231231231'),
            new ToolEntry('订水系统', '再忙也不要忘记喝水呦', { "id": 16777386, "type": 20000, params: [], "bundleName": "com.lqsy.xdyou", "moduleName": "entry" }, 'https://order.xidian.edu.cn/mobile/thirdoauth/oauth2Xidian/1'),
            new ToolEntry('后勤报修', '足不出户提交报修', { "id": 16777353, "type": 20000, params: [], "bundleName": "com.lqsy.xdyou", "moduleName": "entry" }, 'https://ids.xidian.edu.cn/authserver/login?service=https%3A%2F%2Fids.xidian.edu.cn%2Fauthserver%2Foauth2.0%2FcallbackAuthorize%3Fclient_id%3D869608421533880320%26redirect_uri%3Dhttp%253A%252F%252Frepair.xidian.edu.cn%252Fappsys%252FxidianCasLogin%252FoauthLogin%26response_type%3Dcode%26state%3Dhome%26client_name%3DCasOAuthClient'),
            new ToolEntry('座位预约', '图书馆自习室在线预约', { "id": 16777345, "type": 20000, params: [], "bundleName": "com.lqsy.xdyou", "moduleName": "entry" }, 'http://libspace.xidian.edu.cn'),
            new ToolEntry('校园网', '校园网状态与自助服务', { "id": 16777364, "type": 20000, params: [], "bundleName": "com.lqsy.xdyou", "moduleName": "entry" }, 'https://zfw.xidian.edu.cn'),
            new ToolEntry('物理实验助手', '实验数据处理小工具', { "id": 16777367, "type": 20000, params: [], "bundleName": "com.lqsy.xdyou", "moduleName": "entry" }, 'https://experiment-helper.wizzstudio.com/#/'),
            new ToolEntry('睿思导航', '补充其他校园功能', { "id": 16777365, "type": 20000, params: [], "bundleName": "com.lqsy.xdyou", "moduleName": "entry" }, 'https://nav.xdruisi.cn/')
        ];
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: Toolbox_Params) {
        if (params.entries !== undefined) {
            this.entries = params.entries;
        }
    }
    updateStateVars(params: Toolbox_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
    }
    aboutToBeDeleted() {
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private entries: ToolEntry[];
    private openWeb(url: string): void {
        // 先把登录 cookie 同步进 WebView，保证校内服务免登录
        CasLoginService.getInstance().syncCookiesToWebView().then(() => {
            router.pushUrl({
                url: 'pages/WebPage',
                params: { url: url, title: '' }
            });
        }).catch(() => {
            router.pushUrl({
                url: 'pages/WebPage',
                params: { url: url, title: '' }
            });
        });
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
            Row.padding({ left: 20, right: 20, top: 14, bottom: 10 });
            Row.backgroundColor('#fefefe');
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('工具箱');
            Text.fontSize(20);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor('#182431');
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            List.create();
            List.width('100%');
            List.layoutWeight(1);
            List.scrollBar(BarState.Off);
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
                        ListItem.margin({ left: 12, right: 12, top: 6 });
                    };
                    const deepRenderFunction = (elmtId, isInitialRender) => {
                        itemCreation(elmtId, isInitialRender);
                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                            Row.create();
                            Row.width('100%');
                            Row.height(68);
                            Row.backgroundColor('#f7f7ff');
                            Row.borderRadius(14);
                            Row.onClick(() => {
                                this.openWeb(item.url);
                            });
                        }, Row);
                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                            Image.create(item.icon);
                            Image.width(30);
                            Image.height(30);
                            Image.objectFit(ImageFit.Contain);
                            Image.margin({ left: 14, right: 14 });
                        }, Image);
                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                            Column.create();
                            Column.alignItems(HorizontalAlign.Start);
                            Column.layoutWeight(1);
                        }, Column);
                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                            Text.create(item.title);
                            Text.fontSize(16);
                            Text.fontColor('#182431');
                        }, Text);
                        Text.pop();
                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                            Text.create(item.description);
                            Text.fontSize(12);
                            Text.fontColor('#667085');
                            Text.margin({ top: 3 });
                        }, Text);
                        Text.pop();
                        Column.pop();
                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                            Text.create('›');
                            Text.fontSize(22);
                            Text.fontColor('#CCCCCC');
                            Text.margin({ right: 14 });
                        }, Text);
                        Text.pop();
                        Row.pop();
                        ListItem.pop();
                    };
                    this.observeComponentCreation2(itemCreation2, ListItem);
                    ListItem.pop();
                }
            };
            this.forEachUpdateFunction(elmtId, this.entries, forEachItemGenFunction, (item: ToolEntry) => item.url, false, false);
        }, ForEach);
        ForEach.pop();
        List.pop();
        Column.pop();
    }
    rerender() {
        this.updateDirtyElements();
    }
}
