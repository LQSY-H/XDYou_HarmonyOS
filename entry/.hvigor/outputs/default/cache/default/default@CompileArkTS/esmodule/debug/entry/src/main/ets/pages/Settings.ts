if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface Settings_Params {
    showPwdDialog?: boolean;
    pwdTitle?: string;
    pwdKey?: string;
    pwdInput?: string;
    showAccountDialog?: boolean;
    campusInput?: string;
    buildingInput?: string;
    roomInput?: string;
    showColorDialog?: boolean;
    showModeDialog?: boolean;
    showLanguageDialog?: boolean;
    showBgDialog?: boolean;
    bgShow?: boolean;
    bgPath?: string;
    accentColor?: string;
}
import router from "@ohos:router";
import type common from "@ohos:app.ability.common";
import ConfigurationConstant from "@ohos:app.ability.ConfigurationConstant";
import photoAccessHelper from "@ohos:file.photoAccessHelper";
import fileUri from "@ohos:file.fileuri";
import SettingsItems from "@normalized:N&&&entry/src/main/ets/viewmodel/SettingsItems&";
import type SettingsItemData from '../viewmodel/SettingsItemData';
import { PreferenceUtil } from "@normalized:N&&&entry/src/main/ets/common/database/PreferenceUtil&";
import { HttpUtil } from "@normalized:N&&&entry/src/main/ets/common/network/HttpUtil&";
import { CacheService } from "@normalized:N&&&entry/src/main/ets/services/CacheService&";
import { VersionService } from "@normalized:N&&&entry/src/main/ets/services/VersionService&";
import { ToastUtil } from "@normalized:N&&&entry/src/main/ets/common/utils/ToastUtil&";
const ACCENT_PRESETS: string[] = ['#3f5f90', '#2979FF', '#7C4DFF', '#00897B', '#F4511E', '#C2185B'];
export default class Settings extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__showPwdDialog = new ObservedPropertySimplePU(false, this, "showPwdDialog");
        this.__pwdTitle = new ObservedPropertySimplePU('', this, "pwdTitle");
        this.__pwdKey = new ObservedPropertySimplePU('', this, "pwdKey");
        this.__pwdInput = new ObservedPropertySimplePU('', this, "pwdInput");
        this.__showAccountDialog = new ObservedPropertySimplePU(false, this, "showAccountDialog");
        this.__campusInput = new ObservedPropertySimplePU('北', this, "campusInput");
        this.__buildingInput = new ObservedPropertySimplePU('', this, "buildingInput");
        this.__roomInput = new ObservedPropertySimplePU('', this, "roomInput");
        this.__showColorDialog = new ObservedPropertySimplePU(false, this, "showColorDialog");
        this.__showModeDialog = new ObservedPropertySimplePU(false, this, "showModeDialog");
        this.__showLanguageDialog = new ObservedPropertySimplePU(false, this, "showLanguageDialog");
        this.__showBgDialog = new ObservedPropertySimplePU(false, this, "showBgDialog");
        this.__bgShow = new ObservedPropertySimplePU(false, this, "bgShow");
        this.__bgPath = new ObservedPropertySimplePU('', this, "bgPath");
        this.__accentColor = new ObservedPropertySimplePU(PreferenceUtil.getString('accent_color', '#3f5f90'), this, "accentColor");
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: Settings_Params) {
        if (params.showPwdDialog !== undefined) {
            this.showPwdDialog = params.showPwdDialog;
        }
        if (params.pwdTitle !== undefined) {
            this.pwdTitle = params.pwdTitle;
        }
        if (params.pwdKey !== undefined) {
            this.pwdKey = params.pwdKey;
        }
        if (params.pwdInput !== undefined) {
            this.pwdInput = params.pwdInput;
        }
        if (params.showAccountDialog !== undefined) {
            this.showAccountDialog = params.showAccountDialog;
        }
        if (params.campusInput !== undefined) {
            this.campusInput = params.campusInput;
        }
        if (params.buildingInput !== undefined) {
            this.buildingInput = params.buildingInput;
        }
        if (params.roomInput !== undefined) {
            this.roomInput = params.roomInput;
        }
        if (params.showColorDialog !== undefined) {
            this.showColorDialog = params.showColorDialog;
        }
        if (params.showModeDialog !== undefined) {
            this.showModeDialog = params.showModeDialog;
        }
        if (params.showLanguageDialog !== undefined) {
            this.showLanguageDialog = params.showLanguageDialog;
        }
        if (params.showBgDialog !== undefined) {
            this.showBgDialog = params.showBgDialog;
        }
        if (params.bgShow !== undefined) {
            this.bgShow = params.bgShow;
        }
        if (params.bgPath !== undefined) {
            this.bgPath = params.bgPath;
        }
        if (params.accentColor !== undefined) {
            this.accentColor = params.accentColor;
        }
    }
    updateStateVars(params: Settings_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__showPwdDialog.purgeDependencyOnElmtId(rmElmtId);
        this.__pwdTitle.purgeDependencyOnElmtId(rmElmtId);
        this.__pwdKey.purgeDependencyOnElmtId(rmElmtId);
        this.__pwdInput.purgeDependencyOnElmtId(rmElmtId);
        this.__showAccountDialog.purgeDependencyOnElmtId(rmElmtId);
        this.__campusInput.purgeDependencyOnElmtId(rmElmtId);
        this.__buildingInput.purgeDependencyOnElmtId(rmElmtId);
        this.__roomInput.purgeDependencyOnElmtId(rmElmtId);
        this.__showColorDialog.purgeDependencyOnElmtId(rmElmtId);
        this.__showModeDialog.purgeDependencyOnElmtId(rmElmtId);
        this.__showLanguageDialog.purgeDependencyOnElmtId(rmElmtId);
        this.__showBgDialog.purgeDependencyOnElmtId(rmElmtId);
        this.__bgShow.purgeDependencyOnElmtId(rmElmtId);
        this.__bgPath.purgeDependencyOnElmtId(rmElmtId);
        this.__accentColor.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__showPwdDialog.aboutToBeDeleted();
        this.__pwdTitle.aboutToBeDeleted();
        this.__pwdKey.aboutToBeDeleted();
        this.__pwdInput.aboutToBeDeleted();
        this.__showAccountDialog.aboutToBeDeleted();
        this.__campusInput.aboutToBeDeleted();
        this.__buildingInput.aboutToBeDeleted();
        this.__roomInput.aboutToBeDeleted();
        this.__showColorDialog.aboutToBeDeleted();
        this.__showModeDialog.aboutToBeDeleted();
        this.__showLanguageDialog.aboutToBeDeleted();
        this.__showBgDialog.aboutToBeDeleted();
        this.__bgShow.aboutToBeDeleted();
        this.__bgPath.aboutToBeDeleted();
        this.__accentColor.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __showPwdDialog: ObservedPropertySimplePU<boolean>;
    get showPwdDialog() {
        return this.__showPwdDialog.get();
    }
    set showPwdDialog(newValue: boolean) {
        this.__showPwdDialog.set(newValue);
    }
    private __pwdTitle: ObservedPropertySimplePU<string>;
    get pwdTitle() {
        return this.__pwdTitle.get();
    }
    set pwdTitle(newValue: string) {
        this.__pwdTitle.set(newValue);
    }
    private __pwdKey: ObservedPropertySimplePU<string>;
    get pwdKey() {
        return this.__pwdKey.get();
    }
    set pwdKey(newValue: string) {
        this.__pwdKey.set(newValue);
    }
    private __pwdInput: ObservedPropertySimplePU<string>;
    get pwdInput() {
        return this.__pwdInput.get();
    }
    set pwdInput(newValue: string) {
        this.__pwdInput.set(newValue);
    }
    private __showAccountDialog: ObservedPropertySimplePU<boolean>;
    get showAccountDialog() {
        return this.__showAccountDialog.get();
    }
    set showAccountDialog(newValue: boolean) {
        this.__showAccountDialog.set(newValue);
    }
    private __campusInput: ObservedPropertySimplePU<string>;
    get campusInput() {
        return this.__campusInput.get();
    }
    set campusInput(newValue: string) {
        this.__campusInput.set(newValue);
    }
    private __buildingInput: ObservedPropertySimplePU<string>;
    get buildingInput() {
        return this.__buildingInput.get();
    }
    set buildingInput(newValue: string) {
        this.__buildingInput.set(newValue);
    }
    private __roomInput: ObservedPropertySimplePU<string>;
    get roomInput() {
        return this.__roomInput.get();
    }
    set roomInput(newValue: string) {
        this.__roomInput.set(newValue);
    }
    private __showColorDialog: ObservedPropertySimplePU<boolean>;
    get showColorDialog() {
        return this.__showColorDialog.get();
    }
    set showColorDialog(newValue: boolean) {
        this.__showColorDialog.set(newValue);
    }
    private __showModeDialog: ObservedPropertySimplePU<boolean>;
    get showModeDialog() {
        return this.__showModeDialog.get();
    }
    set showModeDialog(newValue: boolean) {
        this.__showModeDialog.set(newValue);
    }
    private __showLanguageDialog: ObservedPropertySimplePU<boolean>;
    get showLanguageDialog() {
        return this.__showLanguageDialog.get();
    }
    set showLanguageDialog(newValue: boolean) {
        this.__showLanguageDialog.set(newValue);
    }
    private __showBgDialog: ObservedPropertySimplePU<boolean>;
    get showBgDialog() {
        return this.__showBgDialog.get();
    }
    set showBgDialog(newValue: boolean) {
        this.__showBgDialog.set(newValue);
    }
    private __bgShow: ObservedPropertySimplePU<boolean>;
    get bgShow() {
        return this.__bgShow.get();
    }
    set bgShow(newValue: boolean) {
        this.__bgShow.set(newValue);
    }
    private __bgPath: ObservedPropertySimplePU<string>;
    get bgPath() {
        return this.__bgPath.get();
    }
    set bgPath(newValue: string) {
        this.__bgPath.set(newValue);
    }
    private __accentColor: ObservedPropertySimplePU<string>;
    get accentColor() {
        return this.__accentColor.get();
    }
    set accentColor(newValue: string) {
        this.__accentColor.set(newValue);
    }
    settingCell(item: SettingsItemData, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.justifyContent(FlexAlign.SpaceBetween);
            Row.width('100%');
            Row.padding({ left: 8, right: 8 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Image.create(item.img);
            Image.fillColor(item.imgcolor);
            Image.height(22);
            Image.margin({ left: 8, right: 12 });
        }, Image);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(item.title);
            Text.fontSize(16);
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (item.subtitle === 'switch') {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Toggle.create({
                            type: ToggleType.Switch,
                            isOn: item.id === 'forumtab'
                                ? PreferenceUtil.getBool('show_ruisi_tab', true)
                                : PreferenceUtil.getBool('class_bg_show', false)
                        });
                        Toggle.onChange((value: boolean) => {
                            if (item.id === 'forumtab') {
                                PreferenceUtil.putBool('show_ruisi_tab', value);
                                AppStorage.setOrCreate('show_ruisi_tab', value);
                                ToastUtil.show(value ? '已开启底部睿思论坛' : '已关闭底部睿思论坛');
                            }
                            else {
                                this.openBgDialog(value);
                            }
                        });
                    }, Toggle);
                    Toggle.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create();
                        Row.justifyContent(FlexAlign.End);
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(item.subtitle);
                        Text.fontSize(14);
                        Text.fontColor('#222222');
                        Text.margin({ right: 4 });
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Image.create({ "id": 16777377, "type": 20000, params: [], "bundleName": "com.lqsy.xdyou", "moduleName": "entry" });
                        Image.fillColor('#3f5f90');
                        Image.width(12);
                        Image.height(24);
                        Image.margin({ right: 8 });
                    }, Image);
                    Row.pop();
                });
            }
        }, If);
        If.pop();
        Row.pop();
    }
    MenuItemClick(item: SettingsItemData): void {
        switch (item.id) {
            case 'pepwd':
                this.openPwd('体育系统密码设置', 'sport_password');
                break;
            case 'phypwd':
                this.openPwd('物理实验密码设置', 'physics_pwd');
                break;
            case 'dianfeiroom':
                this.openAccount();
                break;
            case 'dianfeipwd':
                this.openPwd('电费密码设置', 'electricity_password');
                break;
            case 'internetpwd':
                this.openPwd('校园网密码设置', 'schoolnet_password');
                break;
            case 'themecolor':
                this.showColorDialog = true;
                break;
            case 'darkmode':
                this.showModeDialog = true;
                break;
            case 'language':
                this.showLanguageDialog = true;
                break;
            case 'clsbgswitch':
                this.openBgDialog(false);
                break;
            case 'clsbgselect':
                this.selectBgImage();
                break;
            case 'refreshclstab':
                this.forceRefreshClasstable();
                break;
            case 'clean':
                this.cleanCache();
                break;
            case 'logout':
                this.logout();
                break;
            case 'aboutus':
                router.pushUrl({ url: 'pages/About' });
                break;
            case 'update':
                this.checkUpdate();
                break;
        }
    }
    // ==================== 密码设置 ====================
    private openPwd(title: string, key: string): void {
        this.pwdTitle = title;
        this.pwdKey = key;
        this.pwdInput = PreferenceUtil.getString(key);
        this.showPwdDialog = true;
    }
    private savePwd(): void {
        PreferenceUtil.putString(this.pwdKey, this.pwdInput);
        PreferenceUtil.putBool(this.pwdKey + '_set', this.pwdInput.length > 0);
        this.showPwdDialog = false;
        ToastUtil.show('已保存');
    }
    // ==================== 电费账号 ====================
    private openAccount(): void {
        const saved: string = PreferenceUtil.getString('electricity_account');
        const parts: string[] = saved.split('-');
        this.campusInput = parts.length >= 3 ? parts[0] : '北';
        this.buildingInput = parts.length >= 3 ? parts[1] : '';
        this.roomInput = parts.length >= 3 ? parts[2] : '';
        this.showAccountDialog = true;
    }
    private saveAccount(): void {
        const v: string = this.campusInput.trim() + '-' + this.buildingInput.trim() + '-' + this.roomInput.trim();
        PreferenceUtil.putString('electricity_account', v);
        this.showAccountDialog = false;
        ToastUtil.show('电费账号已保存');
    }
    // ==================== 个性化 ====================
    private applyAccent(color: string): void {
        this.accentColor = color;
        PreferenceUtil.putString('accent_color', color);
        AppStorage.setOrCreate('accent_color', color);
        this.showColorDialog = false;
        ToastUtil.show('主题颜色已切换');
    }
    private applyMode(mode: string): void {
        PreferenceUtil.putString('theme_mode', mode);
        this.showModeDialog = false;
        try {
            const ctx = this.getUIContext().getHostContext() as common.UIAbilityContext;
            if (ctx) {
                let colorMode: number = ConfigurationConstant.ColorMode.COLOR_MODE_NOT_SET;
                if (mode === 'light') {
                    colorMode = ConfigurationConstant.ColorMode.COLOR_MODE_LIGHT;
                }
                else if (mode === 'dark') {
                    colorMode = ConfigurationConstant.ColorMode.COLOR_MODE_DARK;
                }
                ctx.getApplicationContext().setColorMode(colorMode);
            }
        }
        catch (e) {
        }
        ToastUtil.show('深色模式已切换');
    }
    private applyLanguage(lang: string): void {
        PreferenceUtil.putString('language', lang);
        this.showLanguageDialog = false;
        ToastUtil.show(lang === 'zh' ? '已切换为简体中文' : (lang === 'en' ? 'Switched to English' : '已跟随系统'));
    }
    // ==================== 课表背景图 ====================
    private openBgDialog(value: boolean): void {
        this.bgShow = PreferenceUtil.getBool('class_bg_show', false);
        this.bgPath = PreferenceUtil.getString('class_bg_path');
        if (value) {
            this.bgShow = true;
        }
        this.showBgDialog = true;
    }
    private saveBg(): void {
        if (this.bgShow && this.bgPath.length === 0) {
            ToastUtil.show('请先选择一张图片');
            return;
        }
        PreferenceUtil.putBool('class_bg_show', this.bgShow);
        PreferenceUtil.putString('class_bg_path', this.bgPath);
        this.showBgDialog = false;
        ToastUtil.show('课表背景已保存');
    }
    private async selectBgImage(): Promise<void> {
        try {
            const options = new photoAccessHelper.PhotoSelectOptions();
            options.MIMEType = photoAccessHelper.PhotoViewMIMETypes.IMAGE_TYPE;
            options.maxSelectNumber = 1;
            const picker = new photoAccessHelper.PhotoViewPicker();
            const result = await picker.select(options);
            if (result.photoUris.length > 0) {
                const path: string = new fileUri.FileUri(result.photoUris[0]).path;
                this.bgPath = path;
                this.bgShow = true;
                ToastUtil.show('已选择图片');
            }
        }
        catch (e) {
            ToastUtil.show('选择图片失败');
        }
    }
    // ==================== 维护 ====================
    private forceRefreshClasstable(): void {
        this.getUIContext().getPromptAction().showDialog({
            title: '确定强制刷新课表？',
            message: '可能耗时较久，等上几秒就好。\n',
            buttons: [
                { text: '取消', color: '#000000' },
                { text: '确定', color: '#000000' }
            ]
        }).then((res) => {
            if (res.index === 1) {
                CacheService.getInstance().init().then(() => {
                    CacheService.getInstance().clear();
                });
                ToastUtil.show('已清除课表缓存，请重新打开课表');
            }
        });
    }
    private cleanCache(): void {
        this.getUIContext().getPromptAction().showDialog({
            title: '确定清除缓存并重启应用?',
            message: '可解决应用出现的一些问题\n',
            buttons: [
                { text: '取消', color: '#000000' },
                { text: '确定', color: '#ffffbd00' }
            ]
        }).then((res) => {
            if (res.index === 1) {
                this.doCleanCache();
            }
        });
    }
    private async doCleanCache(): Promise<void> {
        try {
            await CacheService.getInstance().init();
            await CacheService.getInstance().clear();
            await HttpUtil.getInstance().clearCookies();
            await PreferenceUtil.delete('exam_schedule_cache');
            await PreferenceUtil.delete('sysj_exp_cache');
            await PreferenceUtil.delete('physics_exp_cache');
            ToastUtil.show('缓存已清除');
        }
        catch (e) {
            ToastUtil.show('清除失败');
        }
    }
    private logout(): void {
        this.getUIContext().getPromptAction().showDialog({
            title: '确定退出登录并重启应用?',
            message: '用于切换账号或者应用出现一些问题时\n',
            buttons: [
                { text: '取消', color: '#000000' },
                { text: '确定', color: '#ffff0000' }
            ]
        }).then((res) => {
            if (res.index === 1) {
                this.doLogout();
            }
        });
    }
    private async doLogout(): Promise<void> {
        try {
            await HttpUtil.getInstance().clearCookies();
            await PreferenceUtil.delete('is_logged_in');
            await PreferenceUtil.delete('is_guest');
            await PreferenceUtil.delete('login_password');
            await PreferenceUtil.delete('mod_auth_cas');
            await PreferenceUtil.delete('user_name');
            CacheService.getInstance().clear();
        }
        catch (e) {
        }
        router.replaceUrl({ url: 'pages/Login' });
    }
    private checkUpdate(): void {
        ToastUtil.show('正在获取信息');
        VersionService.checkForUpdate().then((info) => {
            if (info !== null) {
                ToastUtil.show('发现新版本：' + info.version);
            }
            else {
                ToastUtil.show('当前已是最新版本');
            }
        }).catch(() => {
            ToastUtil.show('检查更新失败');
        });
    }
    // ==================== 弹窗 ====================
    pwdDialog(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.width('82%');
            Column.padding(20);
            Column.backgroundColor('#ffffff');
            Column.borderRadius(16);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.pwdTitle);
            Text.fontSize(16);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor('#182431');
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            TextInput.create({ placeholder: '请输入', text: this.pwdInput });
            TextInput.width('100%');
            TextInput.height(42);
            TextInput.fontSize(15);
            TextInput.type(InputType.Password);
            TextInput.backgroundColor('#f7f7ff');
            TextInput.borderRadius(8);
            TextInput.padding({ left: 12, right: 12 });
            TextInput.margin({ top: 16 });
            TextInput.onChange((value: string) => {
                this.pwdInput = value;
            });
        }, TextInput);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.margin({ top: 18 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel('取消');
            Button.width(96);
            Button.height(36);
            Button.fontSize(14);
            Button.backgroundColor('#E5E8EA');
            Button.fontColor('#182431');
            Button.onClick(() => {
                this.showPwdDialog = false;
            });
        }, Button);
        Button.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel('保存');
            Button.width(96);
            Button.height(36);
            Button.fontSize(14);
            Button.backgroundColor('#3f5f90');
            Button.fontColor('#ffffff');
            Button.margin({ left: 12 });
            Button.onClick(() => {
                this.savePwd();
            });
        }, Button);
        Button.pop();
        Row.pop();
        Column.pop();
    }
    accountDialog(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.width('82%');
            Column.padding(20);
            Column.backgroundColor('#ffffff');
            Column.borderRadius(16);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('电费账号设置');
            Text.fontSize(16);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor('#182431');
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.width('100%');
            Row.margin({ top: 12 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('校区');
            Text.fontSize(14);
            Text.fontColor('#667085');
            Text.width(50);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('北');
            Text.fontSize(15);
            Text.fontColor(this.campusInput === '北' ? '#3f5f90' : '#182431');
            Text.layoutWeight(1);
            Text.textAlign(TextAlign.Center);
            Text.padding(8);
            Text.backgroundColor(this.campusInput === '北' ? '#f7f7ff' : '#ffffff');
            Text.borderRadius(8);
            Text.onClick(() => {
                this.campusInput = '北';
            });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('南');
            Text.fontSize(15);
            Text.fontColor(this.campusInput === '南' ? '#3f5f90' : '#182431');
            Text.layoutWeight(1);
            Text.textAlign(TextAlign.Center);
            Text.padding(8);
            Text.backgroundColor(this.campusInput === '南' ? '#f7f7ff' : '#ffffff');
            Text.borderRadius(8);
            Text.onClick(() => {
                this.campusInput = '南';
            });
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            TextInput.create({ placeholder: '楼号，如 14', text: this.buildingInput });
            TextInput.width('100%');
            TextInput.height(42);
            TextInput.fontSize(15);
            TextInput.type(InputType.Number);
            TextInput.backgroundColor('#f7f7ff');
            TextInput.borderRadius(8);
            TextInput.padding({ left: 12, right: 12 });
            TextInput.margin({ top: 10 });
            TextInput.onChange((value: string) => {
                this.buildingInput = value;
            });
        }, TextInput);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            TextInput.create({ placeholder: '房间号，如 301', text: this.roomInput });
            TextInput.width('100%');
            TextInput.height(42);
            TextInput.fontSize(15);
            TextInput.type(InputType.Number);
            TextInput.backgroundColor('#f7f7ff');
            TextInput.borderRadius(8);
            TextInput.padding({ left: 12, right: 12 });
            TextInput.margin({ top: 10 });
            TextInput.onChange((value: string) => {
                this.roomInput = value;
            });
        }, TextInput);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.margin({ top: 18 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel('取消');
            Button.width(96);
            Button.height(36);
            Button.fontSize(14);
            Button.backgroundColor('#E5E8EA');
            Button.fontColor('#182431');
            Button.onClick(() => {
                this.showAccountDialog = false;
            });
        }, Button);
        Button.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel('保存');
            Button.width(96);
            Button.height(36);
            Button.fontSize(14);
            Button.backgroundColor('#3f5f90');
            Button.fontColor('#ffffff');
            Button.margin({ left: 12 });
            Button.onClick(() => {
                this.saveAccount();
            });
        }, Button);
        Button.pop();
        Row.pop();
        Column.pop();
    }
    colorDialog(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.width('82%');
            Column.padding(20);
            Column.backgroundColor('#ffffff');
            Column.borderRadius(16);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('主题颜色');
            Text.fontSize(16);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor('#182431');
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Grid.create();
            Grid.columnsTemplate('1fr 1fr 1fr');
            Grid.columnsGap(10);
            Grid.rowsGap(12);
            Grid.height(180);
            Grid.margin({ top: 14 });
        }, Grid);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            ForEach.create();
            const forEachItemGenFunction = _item => {
                const color = _item;
                {
                    const itemCreation2 = (elmtId, isInitialRender) => {
                        GridItem.create(() => { }, false);
                    };
                    const observedDeepRender = () => {
                        this.observeComponentCreation2(itemCreation2, GridItem);
                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                            Column.create();
                            Column.width('100%');
                            Column.justifyContent(FlexAlign.Center);
                            Column.onClick(() => {
                                this.applyAccent(color);
                            });
                        }, Column);
                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                            Circle.create();
                            Circle.width(36);
                            Circle.height(36);
                            Circle.fill(color);
                            Circle.border({ width: this.accentColor === color ? 3 : 0, color: '#182431' });
                        }, Circle);
                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                            If.create();
                            if (this.accentColor === color) {
                                this.ifElseBranchUpdateFunction(0, () => {
                                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                                        Text.create('✓');
                                        Text.fontSize(12);
                                        Text.fontColor('#3f5f90');
                                        Text.margin({ top: 4 });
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
                        GridItem.pop();
                    };
                    observedDeepRender();
                }
            };
            this.forEachUpdateFunction(elmtId, ACCENT_PRESETS, forEachItemGenFunction, (color: string) => color, false, false);
        }, ForEach);
        ForEach.pop();
        Grid.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel('取消');
            Button.width(120);
            Button.height(36);
            Button.fontSize(14);
            Button.backgroundColor('#E5E8EA');
            Button.fontColor('#182431');
            Button.margin({ top: 10 });
            Button.onClick(() => {
                this.showColorDialog = false;
            });
        }, Button);
        Button.pop();
        Column.pop();
    }
    optionDialog(title: string, options: string[][], onPick: (v: string) => void, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.width('80%');
            Column.padding(20);
            Column.backgroundColor('#ffffff');
            Column.borderRadius(16);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(title);
            Text.fontSize(16);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor('#182431');
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.margin({ top: 12 });
            Column.backgroundColor('#f7f7ff');
            Column.borderRadius(10);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            ForEach.create();
            const forEachItemGenFunction = _item => {
                const opt = _item;
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Row.create();
                    Row.width('100%');
                    Row.height(46);
                    Row.padding({ left: 16, right: 16 });
                    Row.onClick(() => {
                        onPick(opt[0]);
                    });
                }, Row);
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Text.create(opt[1]);
                    Text.fontSize(15);
                    Text.fontColor('#182431');
                }, Text);
                Text.pop();
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Blank.create();
                }, Blank);
                Blank.pop();
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Text.create('›');
                    Text.fontSize(16);
                    Text.fontColor('#CCCCCC');
                }, Text);
                Text.pop();
                Row.pop();
            };
            this.forEachUpdateFunction(elmtId, options, forEachItemGenFunction, (opt: string[]) => opt[0], false, false);
        }, ForEach);
        ForEach.pop();
        Column.pop();
        Column.pop();
    }
    bgDialog(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.width('82%');
            Column.padding(20);
            Column.backgroundColor('#ffffff');
            Column.borderRadius(16);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('课表背景图');
            Text.fontSize(16);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor('#182431');
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.width('100%');
            Row.margin({ top: 12 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('开启课表背景图');
            Text.fontSize(15);
            Text.fontColor('#182431');
            Text.layoutWeight(1);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Toggle.create({ type: ToggleType.Switch, isOn: this.bgShow });
            Toggle.onChange((value: boolean) => {
                this.bgShow = value;
            });
        }, Toggle);
        Toggle.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel(this.bgPath.length > 0 ? '重新选择图片' : '选择图片');
            Button.width('100%');
            Button.height(40);
            Button.fontSize(14);
            Button.backgroundColor('#f7f7ff');
            Button.fontColor('#3f5f90');
            Button.margin({ top: 12 });
            Button.onClick(() => {
                this.selectBgImage();
            });
        }, Button);
        Button.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.bgPath.length > 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('已选择图片');
                        Text.fontSize(12);
                        Text.fontColor('#2e7d32');
                        Text.margin({ top: 8 });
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
            Row.create();
            Row.margin({ top: 16 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel('取消');
            Button.width(96);
            Button.height(36);
            Button.fontSize(14);
            Button.backgroundColor('#E5E8EA');
            Button.fontColor('#182431');
            Button.onClick(() => {
                this.showBgDialog = false;
            });
        }, Button);
        Button.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel('保存');
            Button.width(96);
            Button.height(36);
            Button.fontSize(14);
            Button.backgroundColor('#3f5f90');
            Button.fontColor('#ffffff');
            Button.margin({ left: 12 });
            Button.onClick(() => {
                this.saveBg();
            });
        }, Button);
        Button.pop();
        Row.pop();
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
            Row.padding({ left: 20, right: 20, top: 14, bottom: 10 });
            Row.backgroundColor('#fefefe');
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('设置');
            Text.fontSize(20);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor('#182431');
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Scroll.create();
            Scroll.padding({ top: 6, bottom: 6 });
            Scroll.width('100%');
            Scroll.layoutWeight(1);
            Scroll.scrollBar(BarState.Off);
        }, Scroll);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            List.create({ space: 12 });
            List.width('100%');
        }, List);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            ForEach.create();
            const forEachItemGenFunction = _item => {
                const group = _item;
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    ListItemGroup.create();
                    ListItemGroup.width('90%');
                    ListItemGroup.margin({ left: '5%', right: '5%' });
                    ListItemGroup.divider({
                        strokeWidth: '1vp',
                        color: '#0d000000',
                        startMargin: '42vp',
                        endMargin: '24vp'
                    });
                    ListItemGroup.backgroundColor('#f7f7ff');
                    ListItemGroup.borderRadius(16);
                }, ListItemGroup);
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    ForEach.create();
                    const forEachItemGenFunction = _item => {
                        const cell = _item;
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
                                ListItem.height(48);
                                ListItem.onClick(() => {
                                    this.MenuItemClick(cell);
                                });
                            };
                            const deepRenderFunction = (elmtId, isInitialRender) => {
                                itemCreation(elmtId, isInitialRender);
                                this.settingCell.bind(this)(cell);
                                ListItem.pop();
                            };
                            this.observeComponentCreation2(itemCreation2, ListItem);
                            ListItem.pop();
                        }
                    };
                    this.forEachUpdateFunction(elmtId, group, forEachItemGenFunction, (cell: SettingsItemData) => cell.id, false, false);
                }, ForEach);
                ForEach.pop();
                ListItemGroup.pop();
            };
            this.forEachUpdateFunction(elmtId, SettingsItems.getSettingsItems(), forEachItemGenFunction, (group: SettingsItemData[]) => JSON.stringify(group), false, false);
        }, ForEach);
        ForEach.pop();
        List.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('');
            Text.height(100);
        }, Text);
        Text.pop();
        Column.pop();
        Column.pop();
        Scroll.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.showPwdDialog) {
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
                            this.showPwdDialog = false;
                        });
                    }, Column);
                    Column.pop();
                    this.pwdDialog.bind(this)();
                    Stack.pop();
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
            if (this.showAccountDialog) {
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
                            this.showAccountDialog = false;
                        });
                    }, Column);
                    Column.pop();
                    this.accountDialog.bind(this)();
                    Stack.pop();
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
            if (this.showColorDialog) {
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
                            this.showColorDialog = false;
                        });
                    }, Column);
                    Column.pop();
                    this.colorDialog.bind(this)();
                    Stack.pop();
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
            if (this.showModeDialog) {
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
                            this.showModeDialog = false;
                        });
                    }, Column);
                    Column.pop();
                    this.optionDialog.bind(this)('深色模式', [
                        ['system', '跟随系统'],
                        ['light', '始终浅色'],
                        ['dark', '始终深色']
                    ], (v: string) => {
                        this.applyMode(v);
                    });
                    Stack.pop();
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
            if (this.showLanguageDialog) {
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
                            this.showLanguageDialog = false;
                        });
                    }, Column);
                    Column.pop();
                    this.optionDialog.bind(this)('语言Language', [
                        ['system', '跟随系统'],
                        ['zh', '简体中文'],
                        ['en', 'English']
                    ], (v: string) => {
                        this.applyLanguage(v);
                    });
                    Stack.pop();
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
            if (this.showBgDialog) {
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
                            this.showBgDialog = false;
                        });
                    }, Column);
                    Column.pop();
                    this.bgDialog.bind(this)();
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
}
