if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface RuisiForum_Params {
    checking?: boolean;
    isLoggedIn?: boolean;
    username?: string;
    password?: string;
    needCaptcha?: boolean;
    captchaHash?: string;
    captchaPm?: image.PixelMap | null;
    captchaText?: string;
    loginLoading?: boolean;
    errorMsg?: string;
    currentTab?: number;
    formhash?: string;
    loginhash?: string;
    tabs?: RuisiTab[];
}
import router from "@ohos:router";
import image from "@ohos:multimedia.image";
import { RuisiApiService } from "@normalized:N&&&entry/src/main/ets/services/RuisiApiService&";
import { RuisiService } from "@normalized:N&&&entry/src/main/ets/services/RuisiService&";
import { TopicListResult } from "@normalized:N&&&entry/src/main/ets/services/RuisiModels&";
import type { LoginPageInfo, Topic, LoginResult } from "@normalized:N&&&entry/src/main/ets/services/RuisiModels&";
import { RuisiTopicList } from "@normalized:N&&&entry/src/main/ets/components/RuisiTopicList&";
import { ToastUtil } from "@normalized:N&&&entry/src/main/ets/common/utils/ToastUtil&";
class RuisiTab {
    title: string = '';
    loadPage: (page: number) => Promise<TopicListResult> = (page: number): Promise<TopicListResult> => Promise.resolve(new TopicListResult());
    constructor(title: string, loadPage: (page: number) => Promise<TopicListResult>) {
        this.title = title;
        this.loadPage = loadPage;
    }
}
function wrapTopicList(fetch: (page: number) => Promise<Topic[]>): (page: number) => Promise<TopicListResult> {
    return (page: number): Promise<TopicListResult> => {
        return fetch(page).then((list: Topic[]) => {
            const r: TopicListResult = new TopicListResult();
            r.topics = list;
            r.totalPages = 1;
            return r;
        });
    };
}
export default class RuisiForum extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__checking = new ObservedPropertySimplePU(true, this, "checking");
        this.__isLoggedIn = new ObservedPropertySimplePU(false, this, "isLoggedIn");
        this.__username = new ObservedPropertySimplePU('', this, "username");
        this.__password = new ObservedPropertySimplePU('', this, "password");
        this.__needCaptcha = new ObservedPropertySimplePU(false, this, "needCaptcha");
        this.__captchaHash = new ObservedPropertySimplePU('', this, "captchaHash");
        this.__captchaPm = new ObservedPropertyObjectPU(null, this, "captchaPm");
        this.__captchaText = new ObservedPropertySimplePU('', this, "captchaText");
        this.__loginLoading = new ObservedPropertySimplePU(false, this, "loginLoading");
        this.__errorMsg = new ObservedPropertySimplePU('', this, "errorMsg");
        this.__currentTab = new ObservedPropertySimplePU(0, this, "currentTab");
        this.formhash = '';
        this.loginhash = '';
        this.tabs = [
            new RuisiTab('最新发表', wrapTopicList((p: number) => RuisiApiService.getInstance().getNewThreads(p))),
            new RuisiTab('最新回复', wrapTopicList((p: number) => RuisiApiService.getInstance().getNewReplies(p))),
            new RuisiTab('灌水', (p: number) => RuisiApiService.getInstance().getTopicList(72, p)),
            new RuisiTab('摄影', (p: number) => RuisiApiService.getInstance().getTopicList(561, p)),
            new RuisiTab('二手交易', (p: number) => RuisiApiService.getInstance().getTopicList(110, p)),
            new RuisiTab('就业信息', (p: number) => RuisiApiService.getInstance().getTopicList(553, p)),
            new RuisiTab('失物招领', (p: number) => RuisiApiService.getInstance().getTopicList(142, p))
        ];
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: RuisiForum_Params) {
        if (params.checking !== undefined) {
            this.checking = params.checking;
        }
        if (params.isLoggedIn !== undefined) {
            this.isLoggedIn = params.isLoggedIn;
        }
        if (params.username !== undefined) {
            this.username = params.username;
        }
        if (params.password !== undefined) {
            this.password = params.password;
        }
        if (params.needCaptcha !== undefined) {
            this.needCaptcha = params.needCaptcha;
        }
        if (params.captchaHash !== undefined) {
            this.captchaHash = params.captchaHash;
        }
        if (params.captchaPm !== undefined) {
            this.captchaPm = params.captchaPm;
        }
        if (params.captchaText !== undefined) {
            this.captchaText = params.captchaText;
        }
        if (params.loginLoading !== undefined) {
            this.loginLoading = params.loginLoading;
        }
        if (params.errorMsg !== undefined) {
            this.errorMsg = params.errorMsg;
        }
        if (params.currentTab !== undefined) {
            this.currentTab = params.currentTab;
        }
        if (params.formhash !== undefined) {
            this.formhash = params.formhash;
        }
        if (params.loginhash !== undefined) {
            this.loginhash = params.loginhash;
        }
        if (params.tabs !== undefined) {
            this.tabs = params.tabs;
        }
    }
    updateStateVars(params: RuisiForum_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__checking.purgeDependencyOnElmtId(rmElmtId);
        this.__isLoggedIn.purgeDependencyOnElmtId(rmElmtId);
        this.__username.purgeDependencyOnElmtId(rmElmtId);
        this.__password.purgeDependencyOnElmtId(rmElmtId);
        this.__needCaptcha.purgeDependencyOnElmtId(rmElmtId);
        this.__captchaHash.purgeDependencyOnElmtId(rmElmtId);
        this.__captchaPm.purgeDependencyOnElmtId(rmElmtId);
        this.__captchaText.purgeDependencyOnElmtId(rmElmtId);
        this.__loginLoading.purgeDependencyOnElmtId(rmElmtId);
        this.__errorMsg.purgeDependencyOnElmtId(rmElmtId);
        this.__currentTab.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__checking.aboutToBeDeleted();
        this.__isLoggedIn.aboutToBeDeleted();
        this.__username.aboutToBeDeleted();
        this.__password.aboutToBeDeleted();
        this.__needCaptcha.aboutToBeDeleted();
        this.__captchaHash.aboutToBeDeleted();
        this.__captchaPm.aboutToBeDeleted();
        this.__captchaText.aboutToBeDeleted();
        this.__loginLoading.aboutToBeDeleted();
        this.__errorMsg.aboutToBeDeleted();
        this.__currentTab.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __checking: ObservedPropertySimplePU<boolean>;
    get checking() {
        return this.__checking.get();
    }
    set checking(newValue: boolean) {
        this.__checking.set(newValue);
    }
    private __isLoggedIn: ObservedPropertySimplePU<boolean>;
    get isLoggedIn() {
        return this.__isLoggedIn.get();
    }
    set isLoggedIn(newValue: boolean) {
        this.__isLoggedIn.set(newValue);
    }
    // 登录表单状态
    private __username: ObservedPropertySimplePU<string>;
    get username() {
        return this.__username.get();
    }
    set username(newValue: string) {
        this.__username.set(newValue);
    }
    private __password: ObservedPropertySimplePU<string>;
    get password() {
        return this.__password.get();
    }
    set password(newValue: string) {
        this.__password.set(newValue);
    }
    private __needCaptcha: ObservedPropertySimplePU<boolean>;
    get needCaptcha() {
        return this.__needCaptcha.get();
    }
    set needCaptcha(newValue: boolean) {
        this.__needCaptcha.set(newValue);
    }
    private __captchaHash: ObservedPropertySimplePU<string>;
    get captchaHash() {
        return this.__captchaHash.get();
    }
    set captchaHash(newValue: string) {
        this.__captchaHash.set(newValue);
    }
    private __captchaPm: ObservedPropertyObjectPU<image.PixelMap | null>;
    get captchaPm() {
        return this.__captchaPm.get();
    }
    set captchaPm(newValue: image.PixelMap | null) {
        this.__captchaPm.set(newValue);
    }
    private __captchaText: ObservedPropertySimplePU<string>;
    get captchaText() {
        return this.__captchaText.get();
    }
    set captchaText(newValue: string) {
        this.__captchaText.set(newValue);
    }
    private __loginLoading: ObservedPropertySimplePU<boolean>;
    get loginLoading() {
        return this.__loginLoading.get();
    }
    set loginLoading(newValue: boolean) {
        this.__loginLoading.set(newValue);
    }
    private __errorMsg: ObservedPropertySimplePU<string>;
    get errorMsg() {
        return this.__errorMsg.get();
    }
    set errorMsg(newValue: string) {
        this.__errorMsg.set(newValue);
    }
    private __currentTab: ObservedPropertySimplePU<number>;
    get currentTab() {
        return this.__currentTab.get();
    }
    set currentTab(newValue: number) {
        this.__currentTab.set(newValue);
    }
    private formhash: string;
    private loginhash: string;
    private tabs: RuisiTab[];
    aboutToAppear(): void {
        this.checkLogin();
    }
    private async checkLogin(): Promise<void> {
        this.checking = true;
        try {
            const api: RuisiApiService = RuisiApiService.getInstance();
            const logged: boolean = await api.checkAndAutoLogin();
            this.isLoggedIn = logged;
            if (!logged) {
                this.username = RuisiService.getInstance().getUsername();
                this.prepareCaptcha();
            }
        }
        catch (e) {
            this.isLoggedIn = false;
            this.errorMsg = '检查登录状态失败';
            this.prepareCaptcha();
        }
        this.checking = false;
    }
    private async prepareCaptcha(): Promise<void> {
        try {
            const info: LoginPageInfo = await RuisiApiService.getInstance().getLoginPageInfo();
            this.formhash = info.formhash;
            this.loginhash = info.loginhash;
            this.captchaHash = info.seccodehash;
            this.needCaptcha = info.seccodehash.length > 0;
            if (this.needCaptcha) {
                await this.loadCaptchaImage();
            }
        }
        catch (e) {
            this.errorMsg = '验证码加载失败';
        }
    }
    private async loadCaptchaImage(): Promise<void> {
        try {
            const buf: ArrayBuffer | null = await RuisiApiService.getInstance().getCaptchaImage(this.captchaHash);
            if (buf === null) {
                this.errorMsg = '验证码加载失败';
                return;
            }
            const source: image.ImageSource = image.createImageSource(buf);
            this.captchaPm = await source.createPixelMap();
        }
        catch (e) {
            this.errorMsg = '验证码加载失败';
        }
    }
    private async refreshCaptcha(): Promise<void> {
        this.captchaText = '';
        await this.prepareCaptcha();
    }
    private async doLogin(): Promise<void> {
        this.errorMsg = '';
        if (this.username.length === 0) {
            this.errorMsg = '请输入用户名';
            return;
        }
        if (this.password.length === 0) {
            this.errorMsg = '请输入密码';
            return;
        }
        if (this.needCaptcha && this.captchaText.length === 0) {
            this.errorMsg = '请输入验证码';
            return;
        }
        this.loginLoading = true;
        try {
            const result: LoginResult = await RuisiApiService.getInstance().login(this.username, this.password, this.formhash, this.loginhash, this.needCaptcha ? this.captchaText : undefined, this.needCaptcha ? this.captchaHash : undefined);
            if (result.success) {
                const svc: RuisiService = RuisiService.getInstance();
                await svc.setLoggedIn(true);
                await svc.setUsername(this.username);
                await svc.setPassword(this.password);
                ToastUtil.show('登录成功');
                this.isLoggedIn = true;
            }
            else {
                this.errorMsg = result.message;
                if (this.needCaptcha) {
                    this.captchaText = '';
                    await this.refreshCaptcha();
                }
            }
        }
        catch (e) {
            this.errorMsg = '登录失败: ' + String(e);
        }
        this.loginLoading = false;
    }
    private async logout(): Promise<void> {
        await RuisiService.getInstance().setLoggedIn(false);
        this.isLoggedIn = false;
        this.captchaText = '';
        this.prepareCaptcha();
    }
    loginForm(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Scroll.create();
            Scroll.width('100%');
            Scroll.height('100%');
            Scroll.scrollBar(BarState.Off);
        }, Scroll);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.width('100%');
            Column.alignItems(HorizontalAlign.Center);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('💬');
            Text.fontSize(52);
            Text.margin({ top: 40, bottom: 20 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('登录睿思论坛');
            Text.fontSize(20);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor('#182431');
            Text.margin({ bottom: 24 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            TextInput.create({ placeholder: '用户名', text: this.username });
            TextInput.width('86%');
            TextInput.height(46);
            TextInput.fontSize(16);
            TextInput.backgroundColor('#ffffff');
            TextInput.borderRadius(10);
            TextInput.padding({ left: 14, right: 14 });
            TextInput.border({ width: 1, color: '#E3E6EB' });
            TextInput.onChange((value: string) => {
                this.username = value;
            });
        }, TextInput);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            TextInput.create({ placeholder: '密码', text: this.password });
            TextInput.width('86%');
            TextInput.height(46);
            TextInput.fontSize(16);
            TextInput.type(InputType.Password);
            TextInput.backgroundColor('#ffffff');
            TextInput.borderRadius(10);
            TextInput.padding({ left: 14, right: 14 });
            TextInput.border({ width: 1, color: '#E3E6EB' });
            TextInput.margin({ top: 12 });
            TextInput.onChange((value: string) => {
                this.password = value;
            });
        }, TextInput);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.needCaptcha) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create();
                        Row.width('86%');
                        Row.margin({ top: 12 });
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        TextInput.create({ placeholder: '验证码', text: this.captchaText });
                        TextInput.height(44);
                        TextInput.fontSize(15);
                        TextInput.backgroundColor('#ffffff');
                        TextInput.borderRadius(10);
                        TextInput.padding({ left: 12, right: 12 });
                        TextInput.border({ width: 1, color: '#E3E6EB' });
                        TextInput.layoutWeight(1);
                        TextInput.onChange((value: string) => {
                            this.captchaText = value;
                        });
                    }, TextInput);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        If.create();
                        if (this.captchaPm !== null) {
                            this.ifElseBranchUpdateFunction(0, () => {
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Image.create(this.captchaPm);
                                    Image.width(110);
                                    Image.height(44);
                                    Image.borderRadius(8);
                                    Image.margin({ left: 10 });
                                    Image.onClick(() => {
                                        this.refreshCaptcha();
                                    });
                                }, Image);
                            });
                        }
                        else {
                            this.ifElseBranchUpdateFunction(1, () => {
                            });
                        }
                    }, If);
                    If.pop();
                    Row.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.errorMsg.length > 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(this.errorMsg);
                        Text.fontSize(13);
                        Text.fontColor('#e15759');
                        Text.margin({ top: 10 });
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
            Button.createWithLabel('登 录');
            Button.width('86%');
            Button.height(44);
            Button.fontSize(16);
            Button.backgroundColor('#3f5f90');
            Button.fontColor('#ffffff');
            Button.margin({ top: 22 });
            Button.enabled(!this.loginLoading);
            Button.onClick(() => {
                this.doLogin();
            });
        }, Button);
        Button.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('睿思账号与统一认证账号相互独立');
            Text.fontSize(11);
            Text.fontColor('#99A2AF');
            Text.margin({ top: 14, bottom: 30 });
        }, Text);
        Text.pop();
        Column.pop();
        Scroll.pop();
    }
    homeContent(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.width('100%');
            Column.height('100%');
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.width('100%');
            Row.height(52);
            Row.backgroundColor('#ffffff');
            Row.shadow({ radius: 3, color: '#0A000000', offsetY: 1 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('睿思论坛');
            Text.fontSize(20);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor('#182431');
            Text.margin({ left: 20 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Blank.create();
        }, Blank);
        Blank.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('搜索');
            Text.fontSize(14);
            Text.fontColor('#3f5f90');
            Text.margin({ right: 14 });
            Text.onClick(() => {
                router.pushUrl({ url: 'pages/RuisiSearch' });
            });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('版块');
            Text.fontSize(14);
            Text.fontColor('#3f5f90');
            Text.margin({ right: 14 });
            Text.onClick(() => {
                router.pushUrl({ url: 'pages/RuisiForumList' });
            });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('退出');
            Text.fontSize(14);
            Text.fontColor('#e15759');
            Text.margin({ right: 14 });
            Text.onClick(() => {
                this.logout();
            });
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 横向标签（避免与底部 Tab 嵌套冲突）
            Scroll.create();
            // 横向标签（避免与底部 Tab 嵌套冲突）
            Scroll.scrollable(ScrollDirection.Horizontal);
            // 横向标签（避免与底部 Tab 嵌套冲突）
            Scroll.scrollBar(BarState.Off);
            // 横向标签（避免与底部 Tab 嵌套冲突）
            Scroll.width('100%');
            // 横向标签（避免与底部 Tab 嵌套冲突）
            Scroll.backgroundColor('#fefefe');
        }, Scroll);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.padding({ left: 12, right: 12, top: 8, bottom: 8 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            ForEach.create();
            const forEachItemGenFunction = (_item, index: number) => {
                const item = _item;
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Text.create(item.title);
                    Text.fontSize(14);
                    Text.fontColor(this.currentTab === index ? '#ffffff' : '#182431');
                    Text.fontWeight(this.currentTab === index ? FontWeight.Medium : FontWeight.Normal);
                    Text.padding({ left: 13, right: 13, top: 7, bottom: 7 });
                    Text.backgroundColor(this.currentTab === index ? '#3f5f90' : '#f7f7ff');
                    Text.borderRadius(14);
                    Text.margin({ right: 6 });
                    Text.onClick(() => {
                        this.currentTab = index;
                    });
                }, Text);
                Text.pop();
            };
            this.forEachUpdateFunction(elmtId, this.tabs, forEachItemGenFunction, (item: RuisiTab) => item.title, true, false);
        }, ForEach);
        ForEach.pop();
        Row.pop();
        // 横向标签（避免与底部 Tab 嵌套冲突）
        Scroll.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            // 当前标签对应的主题列表
            if (this.currentTab === 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    {
                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                            if (isInitialRender) {
                                let componentCall = new RuisiTopicList(this, { loadPage: this.tabs[0].loadPage }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/RuisiForum.ets", line: 333, col: 9 });
                                ViewPU.create(componentCall);
                                let paramsLambda = () => {
                                    return {
                                        loadPage: this.tabs[0].loadPage
                                    };
                                };
                                componentCall.paramsGenerator_ = paramsLambda;
                            }
                            else {
                                this.updateStateVarsOfChildByElmtId(elmtId, {});
                            }
                        }, { name: "RuisiTopicList" });
                    }
                });
            }
            else if (this.currentTab === 1) {
                this.ifElseBranchUpdateFunction(1, () => {
                    {
                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                            if (isInitialRender) {
                                let componentCall = new RuisiTopicList(this, { loadPage: this.tabs[1].loadPage }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/RuisiForum.ets", line: 335, col: 9 });
                                ViewPU.create(componentCall);
                                let paramsLambda = () => {
                                    return {
                                        loadPage: this.tabs[1].loadPage
                                    };
                                };
                                componentCall.paramsGenerator_ = paramsLambda;
                            }
                            else {
                                this.updateStateVarsOfChildByElmtId(elmtId, {});
                            }
                        }, { name: "RuisiTopicList" });
                    }
                });
            }
            else if (this.currentTab === 2) {
                this.ifElseBranchUpdateFunction(2, () => {
                    {
                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                            if (isInitialRender) {
                                let componentCall = new RuisiTopicList(this, { loadPage: this.tabs[2].loadPage }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/RuisiForum.ets", line: 337, col: 9 });
                                ViewPU.create(componentCall);
                                let paramsLambda = () => {
                                    return {
                                        loadPage: this.tabs[2].loadPage
                                    };
                                };
                                componentCall.paramsGenerator_ = paramsLambda;
                            }
                            else {
                                this.updateStateVarsOfChildByElmtId(elmtId, {});
                            }
                        }, { name: "RuisiTopicList" });
                    }
                });
            }
            else if (this.currentTab === 3) {
                this.ifElseBranchUpdateFunction(3, () => {
                    {
                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                            if (isInitialRender) {
                                let componentCall = new RuisiTopicList(this, { loadPage: this.tabs[3].loadPage }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/RuisiForum.ets", line: 339, col: 9 });
                                ViewPU.create(componentCall);
                                let paramsLambda = () => {
                                    return {
                                        loadPage: this.tabs[3].loadPage
                                    };
                                };
                                componentCall.paramsGenerator_ = paramsLambda;
                            }
                            else {
                                this.updateStateVarsOfChildByElmtId(elmtId, {});
                            }
                        }, { name: "RuisiTopicList" });
                    }
                });
            }
            else if (this.currentTab === 4) {
                this.ifElseBranchUpdateFunction(4, () => {
                    {
                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                            if (isInitialRender) {
                                let componentCall = new RuisiTopicList(this, { loadPage: this.tabs[4].loadPage }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/RuisiForum.ets", line: 341, col: 9 });
                                ViewPU.create(componentCall);
                                let paramsLambda = () => {
                                    return {
                                        loadPage: this.tabs[4].loadPage
                                    };
                                };
                                componentCall.paramsGenerator_ = paramsLambda;
                            }
                            else {
                                this.updateStateVarsOfChildByElmtId(elmtId, {});
                            }
                        }, { name: "RuisiTopicList" });
                    }
                });
            }
            else if (this.currentTab === 5) {
                this.ifElseBranchUpdateFunction(5, () => {
                    {
                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                            if (isInitialRender) {
                                let componentCall = new RuisiTopicList(this, { loadPage: this.tabs[5].loadPage }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/RuisiForum.ets", line: 343, col: 9 });
                                ViewPU.create(componentCall);
                                let paramsLambda = () => {
                                    return {
                                        loadPage: this.tabs[5].loadPage
                                    };
                                };
                                componentCall.paramsGenerator_ = paramsLambda;
                            }
                            else {
                                this.updateStateVarsOfChildByElmtId(elmtId, {});
                            }
                        }, { name: "RuisiTopicList" });
                    }
                });
            }
            else {
                this.ifElseBranchUpdateFunction(6, () => {
                    {
                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                            if (isInitialRender) {
                                let componentCall = new RuisiTopicList(this, { loadPage: this.tabs[6].loadPage }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/RuisiForum.ets", line: 345, col: 9 });
                                ViewPU.create(componentCall);
                                let paramsLambda = () => {
                                    return {
                                        loadPage: this.tabs[6].loadPage
                                    };
                                };
                                componentCall.paramsGenerator_ = paramsLambda;
                            }
                            else {
                                this.updateStateVarsOfChildByElmtId(elmtId, {});
                            }
                        }, { name: "RuisiTopicList" });
                    }
                });
            }
        }, If);
        If.pop();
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
            If.create();
            if (this.checking) {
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
                        Text.create('正在检查登录状态...');
                        Text.fontSize(13);
                        Text.fontColor('#667085');
                        Text.margin({ top: 10 });
                    }, Text);
                    Text.pop();
                    Column.pop();
                });
            }
            else if (this.isLoggedIn) {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.homeContent.bind(this)();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(2, () => {
                    this.loginForm.bind(this)();
                });
            }
        }, If);
        If.pop();
        Column.pop();
    }
    rerender() {
        this.updateDirtyElements();
    }
}
