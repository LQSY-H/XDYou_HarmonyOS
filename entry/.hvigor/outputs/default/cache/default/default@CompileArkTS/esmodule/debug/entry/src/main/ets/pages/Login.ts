if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface Login_Params {
    username?: string;
    password?: string;
    passwordVisible?: boolean;
    statusText?: string;
    isSubmitting?: boolean;
    showCaptcha?: boolean;
    sliderLeftPx?: number;
    captchaError?: string;
    puzzleBigPm?: image.PixelMap | null;
    puzzleSmallPm?: image.PixelMap | null;
    showReAuth?: boolean;
    reAuthPhone?: string;
    reAuthCode?: string;
    reAuthMsg?: string;
    reAuthError?: string;
    reAuthCountdown?: number;
    reAuthSending?: boolean;
    reAuthSubmitting?: boolean;
    cas?: CasLoginService;
    tracks?: TrackPoint[];
    dragStartX?: number;
    lastRecordTime?: number;
    lastTrackA?: number;
    lastTrackB?: number;
    activePointer?: number;
    formFields?: CasFormFields | null;
    captchaSmallBase64?: string;
    RECORD_INTERVAL_MS?: number;
    RECORD_DISTANCE_PX?: number;
    THUMB_SIZE?: number;
    dragLimit?: number;
    reAuthUrl?: string;
    reAuthTimerId?: number;
}
import router from "@ohos:router";
import image from "@ohos:multimedia.image";
import inputMethod from "@ohos:inputMethod";
import { PreferenceUtil } from "@normalized:N&&&entry/src/main/ets/common/database/PreferenceUtil&";
import { CasLoginService } from "@normalized:N&&&entry/src/main/ets/services/CasLoginService&";
import type { TrackPoint, SliderPuzzle, PuzzleImages, LoginProgress, CasFormFields, ReAuthSmsResult } from "@normalized:N&&&entry/src/main/ets/services/CasLoginService&";
import { EhallService } from "@normalized:N&&&entry/src/main/ets/services/EhallService&";
import { UserInfoService } from "@normalized:N&&&entry/src/main/ets/services/UserInfoService&";
import { ToastUtil } from "@normalized:N&&&entry/src/main/ets/common/utils/ToastUtil&";
import hilog from "@ohos:hilog";
class Login extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__username = new ObservedPropertySimplePU('', this, "username");
        this.__password = new ObservedPropertySimplePU('', this, "password");
        this.__passwordVisible = new ObservedPropertySimplePU(false, this, "passwordVisible");
        this.__statusText = new ObservedPropertySimplePU('', this, "statusText");
        this.__isSubmitting = new ObservedPropertySimplePU(false, this, "isSubmitting");
        this.__showCaptcha = new ObservedPropertySimplePU(false, this, "showCaptcha");
        this.__sliderLeftPx = new ObservedPropertySimplePU(0, this, "sliderLeftPx");
        this.__captchaError = new ObservedPropertySimplePU('', this, "captchaError");
        this.__puzzleBigPm = new ObservedPropertyObjectPU(null, this, "puzzleBigPm");
        this.__puzzleSmallPm = new ObservedPropertyObjectPU(null, this, "puzzleSmallPm");
        this.__showReAuth = new ObservedPropertySimplePU(false, this, "showReAuth");
        this.__reAuthPhone = new ObservedPropertySimplePU('', this, "reAuthPhone");
        this.__reAuthCode = new ObservedPropertySimplePU('', this, "reAuthCode");
        this.__reAuthMsg = new ObservedPropertySimplePU('', this, "reAuthMsg");
        this.__reAuthError = new ObservedPropertySimplePU('', this, "reAuthError");
        this.__reAuthCountdown = new ObservedPropertySimplePU(0, this, "reAuthCountdown");
        this.__reAuthSending = new ObservedPropertySimplePU(false, this, "reAuthSending");
        this.__reAuthSubmitting = new ObservedPropertySimplePU(false, this, "reAuthSubmitting");
        this.cas = CasLoginService.getInstance();
        this.tracks = [];
        this.dragStartX = 0;
        this.lastRecordTime = 0;
        this.lastTrackA = -999;
        this.lastTrackB = -999;
        this.activePointer = -1;
        this.formFields = null;
        this.captchaSmallBase64 = '';
        this.RECORD_INTERVAL_MS = 20;
        this.RECORD_DISTANCE_PX = 2;
        this.THUMB_SIZE = 42;
        this.dragLimit = 240;
        this.reAuthUrl = '';
        this.reAuthTimerId = -1;
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: Login_Params) {
        if (params.username !== undefined) {
            this.username = params.username;
        }
        if (params.password !== undefined) {
            this.password = params.password;
        }
        if (params.passwordVisible !== undefined) {
            this.passwordVisible = params.passwordVisible;
        }
        if (params.statusText !== undefined) {
            this.statusText = params.statusText;
        }
        if (params.isSubmitting !== undefined) {
            this.isSubmitting = params.isSubmitting;
        }
        if (params.showCaptcha !== undefined) {
            this.showCaptcha = params.showCaptcha;
        }
        if (params.sliderLeftPx !== undefined) {
            this.sliderLeftPx = params.sliderLeftPx;
        }
        if (params.captchaError !== undefined) {
            this.captchaError = params.captchaError;
        }
        if (params.puzzleBigPm !== undefined) {
            this.puzzleBigPm = params.puzzleBigPm;
        }
        if (params.puzzleSmallPm !== undefined) {
            this.puzzleSmallPm = params.puzzleSmallPm;
        }
        if (params.showReAuth !== undefined) {
            this.showReAuth = params.showReAuth;
        }
        if (params.reAuthPhone !== undefined) {
            this.reAuthPhone = params.reAuthPhone;
        }
        if (params.reAuthCode !== undefined) {
            this.reAuthCode = params.reAuthCode;
        }
        if (params.reAuthMsg !== undefined) {
            this.reAuthMsg = params.reAuthMsg;
        }
        if (params.reAuthError !== undefined) {
            this.reAuthError = params.reAuthError;
        }
        if (params.reAuthCountdown !== undefined) {
            this.reAuthCountdown = params.reAuthCountdown;
        }
        if (params.reAuthSending !== undefined) {
            this.reAuthSending = params.reAuthSending;
        }
        if (params.reAuthSubmitting !== undefined) {
            this.reAuthSubmitting = params.reAuthSubmitting;
        }
        if (params.cas !== undefined) {
            this.cas = params.cas;
        }
        if (params.tracks !== undefined) {
            this.tracks = params.tracks;
        }
        if (params.dragStartX !== undefined) {
            this.dragStartX = params.dragStartX;
        }
        if (params.lastRecordTime !== undefined) {
            this.lastRecordTime = params.lastRecordTime;
        }
        if (params.lastTrackA !== undefined) {
            this.lastTrackA = params.lastTrackA;
        }
        if (params.lastTrackB !== undefined) {
            this.lastTrackB = params.lastTrackB;
        }
        if (params.activePointer !== undefined) {
            this.activePointer = params.activePointer;
        }
        if (params.formFields !== undefined) {
            this.formFields = params.formFields;
        }
        if (params.captchaSmallBase64 !== undefined) {
            this.captchaSmallBase64 = params.captchaSmallBase64;
        }
        if (params.RECORD_INTERVAL_MS !== undefined) {
            this.RECORD_INTERVAL_MS = params.RECORD_INTERVAL_MS;
        }
        if (params.RECORD_DISTANCE_PX !== undefined) {
            this.RECORD_DISTANCE_PX = params.RECORD_DISTANCE_PX;
        }
        if (params.THUMB_SIZE !== undefined) {
            this.THUMB_SIZE = params.THUMB_SIZE;
        }
        if (params.dragLimit !== undefined) {
            this.dragLimit = params.dragLimit;
        }
        if (params.reAuthUrl !== undefined) {
            this.reAuthUrl = params.reAuthUrl;
        }
        if (params.reAuthTimerId !== undefined) {
            this.reAuthTimerId = params.reAuthTimerId;
        }
    }
    updateStateVars(params: Login_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__username.purgeDependencyOnElmtId(rmElmtId);
        this.__password.purgeDependencyOnElmtId(rmElmtId);
        this.__passwordVisible.purgeDependencyOnElmtId(rmElmtId);
        this.__statusText.purgeDependencyOnElmtId(rmElmtId);
        this.__isSubmitting.purgeDependencyOnElmtId(rmElmtId);
        this.__showCaptcha.purgeDependencyOnElmtId(rmElmtId);
        this.__sliderLeftPx.purgeDependencyOnElmtId(rmElmtId);
        this.__captchaError.purgeDependencyOnElmtId(rmElmtId);
        this.__puzzleBigPm.purgeDependencyOnElmtId(rmElmtId);
        this.__puzzleSmallPm.purgeDependencyOnElmtId(rmElmtId);
        this.__showReAuth.purgeDependencyOnElmtId(rmElmtId);
        this.__reAuthPhone.purgeDependencyOnElmtId(rmElmtId);
        this.__reAuthCode.purgeDependencyOnElmtId(rmElmtId);
        this.__reAuthMsg.purgeDependencyOnElmtId(rmElmtId);
        this.__reAuthError.purgeDependencyOnElmtId(rmElmtId);
        this.__reAuthCountdown.purgeDependencyOnElmtId(rmElmtId);
        this.__reAuthSending.purgeDependencyOnElmtId(rmElmtId);
        this.__reAuthSubmitting.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__username.aboutToBeDeleted();
        this.__password.aboutToBeDeleted();
        this.__passwordVisible.aboutToBeDeleted();
        this.__statusText.aboutToBeDeleted();
        this.__isSubmitting.aboutToBeDeleted();
        this.__showCaptcha.aboutToBeDeleted();
        this.__sliderLeftPx.aboutToBeDeleted();
        this.__captchaError.aboutToBeDeleted();
        this.__puzzleBigPm.aboutToBeDeleted();
        this.__puzzleSmallPm.aboutToBeDeleted();
        this.__showReAuth.aboutToBeDeleted();
        this.__reAuthPhone.aboutToBeDeleted();
        this.__reAuthCode.aboutToBeDeleted();
        this.__reAuthMsg.aboutToBeDeleted();
        this.__reAuthError.aboutToBeDeleted();
        this.__reAuthCountdown.aboutToBeDeleted();
        this.__reAuthSending.aboutToBeDeleted();
        this.__reAuthSubmitting.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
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
    private __passwordVisible: ObservedPropertySimplePU<boolean>;
    get passwordVisible() {
        return this.__passwordVisible.get();
    }
    set passwordVisible(newValue: boolean) {
        this.__passwordVisible.set(newValue);
    }
    private __statusText: ObservedPropertySimplePU<string>;
    get statusText() {
        return this.__statusText.get();
    }
    set statusText(newValue: string) {
        this.__statusText.set(newValue);
    }
    private __isSubmitting: ObservedPropertySimplePU<boolean>;
    get isSubmitting() {
        return this.__isSubmitting.get();
    }
    set isSubmitting(newValue: boolean) {
        this.__isSubmitting.set(newValue);
    }
    // 滑块验证码状态
    private __showCaptcha: ObservedPropertySimplePU<boolean>;
    get showCaptcha() {
        return this.__showCaptcha.get();
    }
    set showCaptcha(newValue: boolean) {
        this.__showCaptcha.set(newValue);
    }
    private __sliderLeftPx: ObservedPropertySimplePU<number>;
    get sliderLeftPx() {
        return this.__sliderLeftPx.get();
    }
    set sliderLeftPx(newValue: number) {
        this.__sliderLeftPx.set(newValue);
    }
    private __captchaError: ObservedPropertySimplePU<string>;
    get captchaError() {
        return this.__captchaError.get();
    }
    set captchaError(newValue: string) {
        this.__captchaError.set(newValue);
    }
    private __puzzleBigPm: ObservedPropertyObjectPU<image.PixelMap | null>;
    get puzzleBigPm() {
        return this.__puzzleBigPm.get();
    }
    set puzzleBigPm(newValue: image.PixelMap | null) {
        this.__puzzleBigPm.set(newValue);
    }
    private __puzzleSmallPm: ObservedPropertyObjectPU<image.PixelMap | null>;
    get puzzleSmallPm() {
        return this.__puzzleSmallPm.get();
    }
    set puzzleSmallPm(newValue: image.PixelMap | null) {
        this.__puzzleSmallPm.set(newValue);
    }
    // 二次认证（短信 6 位验证码）
    private __showReAuth: ObservedPropertySimplePU<boolean>;
    get showReAuth() {
        return this.__showReAuth.get();
    }
    set showReAuth(newValue: boolean) {
        this.__showReAuth.set(newValue);
    }
    private __reAuthPhone: ObservedPropertySimplePU<string>;
    get reAuthPhone() {
        return this.__reAuthPhone.get();
    }
    set reAuthPhone(newValue: string) {
        this.__reAuthPhone.set(newValue);
    }
    private __reAuthCode: ObservedPropertySimplePU<string>;
    get reAuthCode() {
        return this.__reAuthCode.get();
    }
    set reAuthCode(newValue: string) {
        this.__reAuthCode.set(newValue);
    }
    private __reAuthMsg: ObservedPropertySimplePU<string>;
    get reAuthMsg() {
        return this.__reAuthMsg.get();
    }
    set reAuthMsg(newValue: string) {
        this.__reAuthMsg.set(newValue);
    }
    private __reAuthError: ObservedPropertySimplePU<string>;
    get reAuthError() {
        return this.__reAuthError.get();
    }
    set reAuthError(newValue: string) {
        this.__reAuthError.set(newValue);
    }
    private __reAuthCountdown: ObservedPropertySimplePU<number>;
    get reAuthCountdown() {
        return this.__reAuthCountdown.get();
    }
    set reAuthCountdown(newValue: number) {
        this.__reAuthCountdown.set(newValue);
    }
    private __reAuthSending: ObservedPropertySimplePU<boolean>;
    get reAuthSending() {
        return this.__reAuthSending.get();
    }
    set reAuthSending(newValue: boolean) {
        this.__reAuthSending.set(newValue);
    }
    private __reAuthSubmitting: ObservedPropertySimplePU<boolean>;
    get reAuthSubmitting() {
        return this.__reAuthSubmitting.get();
    }
    set reAuthSubmitting(newValue: boolean) {
        this.__reAuthSubmitting.set(newValue);
    }
    private cas: CasLoginService;
    private tracks: TrackPoint[];
    private dragStartX: number;
    private lastRecordTime: number;
    private lastTrackA: number;
    private lastTrackB: number;
    private activePointer: number;
    private formFields: CasFormFields | null;
    private captchaSmallBase64: string;
    private readonly RECORD_INTERVAL_MS: number;
    private readonly RECORD_DISTANCE_PX: number;
    private readonly THUMB_SIZE: number;
    private readonly dragLimit: number;
    private reAuthUrl: string;
    private reAuthTimerId: number;
    private hideKeyboard(): void {
        try {
            const controller = inputMethod.getInputMethodController();
            controller.stopInputSession();
        }
        catch (e) {
        }
    }
    aboutToAppear(): void {
        this.username = PreferenceUtil.getString('ids_account');
        this.password = PreferenceUtil.getString('login_password');
    }
    aboutToDisappear(): void {
        if (this.reAuthTimerId !== -1) {
            clearInterval(this.reAuthTimerId);
            this.reAuthTimerId = -1;
        }
    }
    async doLogin(): Promise<void> {
        if (this.username.length === 0) {
            ToastUtil.show('请输入学号');
            return;
        }
        if (this.password.length === 0) {
            ToastUtil.show('请输入密码');
            return;
        }
        await PreferenceUtil.putString('ids_account', this.username);
        await PreferenceUtil.putString('login_password', this.password);
        this.statusText = '';
        this.captchaError = '';
        this.isSubmitting = true;
        this.tracks = [];
        this.sliderLeftPx = 0;
        this.formFields = null;
        try {
            const fields: CasFormFields = await this.cas.getLoginPageForm((p: LoginProgress) => {
                this.statusText = p.message;
            });
            // 已有有效 TGC，直接自动登录成功
            if (!fields.execution) {
                await PreferenceUtil.putBool('is_logged_in', true);
                await PreferenceUtil.putBool('is_guest', false);
                this.statusText = '自动登录成功！';
                this.finishLogin();
                return;
            }
            this.formFields = fields;
            const puzzle: SliderPuzzle = await this.cas.getSliderCaptcha((p: LoginProgress) => {
                this.statusText = p.message;
            });
            this.captchaSmallBase64 = puzzle.smallImage;
            const imgs: PuzzleImages = this.cas.getPuzzleImages(puzzle);
            this.puzzleBigPm = await this.bytesToPixelMap(imgs.bigPm);
            this.puzzleSmallPm = await this.bytesToPixelMap(imgs.smallPm);
            this.showCaptcha = true;
            this.statusText = '请拖动滑块完成验证';
            this.isSubmitting = false;
        }
        catch (e) {
            this.statusText = '加载失败：' + String(e);
            this.isSubmitting = false;
        }
    }
    async doSubmit(): Promise<void> {
        if (this.tracks.length === 0) {
            this.captchaError = '请拖动滑块';
            return;
        }
        if (this.formFields === null) {
            this.captchaError = '表单数据丢失，请重试';
            return;
        }
        this.isSubmitting = true;
        this.captchaError = '';
        this.statusText = '正在验证...';
        try {
            const verified: boolean = await this.cas.verifySliderCaptcha(this.tracks, this.captchaSmallBase64);
            if (!verified) {
                throw new Error('验证码校验失败');
            }
            this.statusText = '正在登录...';
            const success: boolean = await this.cas.postLogin(this.username, this.password, this.formFields, (p: LoginProgress) => {
                this.statusText = p.message;
            });
            if (success) {
                await PreferenceUtil.putBool('is_logged_in', true);
                await PreferenceUtil.putBool('is_guest', false);
                hilog.info(0x0000, 'Login', 'login success, is_logged_in persisted');
                EhallService.getInstance().clearSessionCache();
                this.cas.checkWhetherPostgraduate();
                this.fetchUserInfo();
                this.statusText = '登录成功！';
                this.finishLogin();
            }
            else {
                const reauth: string = this.cas.lastReAuthLocation;
                if (reauth.length > 0 && this.cas.isReAuthLocation(reauth)) {
                    hilog.info(0x0000, 'Login', 're-auth required: %{public}s', reauth);
                    // 滑块验证通过后，还需要短信二次认证（独立 6 位验证码）
                    this.reAuthUrl = reauth;
                    this.reAuthCode = '';
                    this.reAuthMsg = '';
                    this.reAuthError = '';
                    this.showReAuth = true;
                    this.sendReAuthSms();
                }
                else {
                    this.statusText = '登录失败，请重试';
                    this.toForm();
                }
            }
        }
        catch (e) {
            this.statusText = String(e);
            this.toForm();
            this.isSubmitting = false;
        }
    }
    // 异步拉取用户信息（不阻塞登录跳转）
    private fetchUserInfo(): void {
        try {
            UserInfoService.getInstance().fetchFromEhall(this.username).then((ok: boolean) => {
                if (ok) {
                    PreferenceUtil.putBool('user_info_initialized', true);
                }
            }).catch(() => {
            });
        }
        catch (e) {
        }
    }
    // ==================== 二次认证 ====================
    private sendReAuthSms(): void {
        this.reAuthSending = true;
        this.reAuthError = '';
        this.cas.sendReAuthSms(this.username, this.reAuthUrl).then((result: ReAuthSmsResult) => {
            this.reAuthPhone = result.mobile;
            this.reAuthMsg = result.message + (result.mobile.length > 0 ? '（' + result.mobile + '）' : '');
            if (this.reAuthTimerId !== -1) {
                clearInterval(this.reAuthTimerId);
            }
            this.reAuthCountdown = result.retrySeconds > 0 ? result.retrySeconds : 60;
            this.reAuthTimerId = setInterval(() => {
                this.reAuthCountdown--;
                if (this.reAuthCountdown <= 0 && this.reAuthTimerId !== -1) {
                    clearInterval(this.reAuthTimerId);
                    this.reAuthTimerId = -1;
                }
            }, 1000);
        }).catch((e: Error) => {
            this.reAuthError = String(e);
        }).finally(() => {
            this.reAuthSending = false;
        });
    }
    private doReAuthSubmit(): void {
        if (this.reAuthCode.trim().length < 6) {
            this.reAuthError = '请输入 6 位短信验证码';
            return;
        }
        this.reAuthSubmitting = true;
        this.reAuthError = '';
        this.cas.submitReAuthCode(this.reAuthCode, this.reAuthUrl).then((location: string) => {
            return this.cas.followLoginRedirects(location);
        }).then(async (ok: boolean) => {
            this.reAuthSubmitting = false;
            if (ok) {
                this.showReAuth = false;
                await PreferenceUtil.putBool('is_logged_in', true);
                await PreferenceUtil.putBool('is_guest', false);
                hilog.info(0x0000, 'Login', 're-auth success, is_logged_in persisted');
                EhallService.getInstance().clearSessionCache();
                this.fetchUserInfo();
                this.statusText = '登录成功！';
                this.finishLogin();
            }
            else {
                // 票据跳转未完成时，再直接校验一次 ehall 登录态
                EhallService.getInstance().checkEhallLogin().then((verified: boolean) => {
                    if (verified) {
                        this.showReAuth = false;
                        PreferenceUtil.putBool('is_logged_in', true);
                        PreferenceUtil.putBool('is_guest', false);
                        EhallService.getInstance().clearSessionCache();
                        this.fetchUserInfo();
                        this.statusText = '登录成功！';
                        this.finishLogin();
                    }
                    else {
                        this.reAuthError = '二次认证完成，但登录状态校验失败，请重试';
                    }
                }).catch(() => {
                    this.reAuthError = '二次认证完成，但登录状态校验失败，请重试';
                });
            }
        }).catch((e: Error) => {
            this.reAuthSubmitting = false;
            this.reAuthError = String(e);
        });
    }
    reAuthDialog(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.width('86%');
            Column.padding(20);
            Column.backgroundColor('#ffffff');
            Column.borderRadius(16);
            Column.margin({ bottom: 24 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Scroll.create();
            Scroll.width('100%');
            Scroll.height(360);
            Scroll.scrollBar(BarState.Off);
        }, Scroll);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.width('100%');
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.width('100%');
            Row.margin({ bottom: 10 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('安全验证');
            Text.fontSize(16);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor('#182431');
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Blank.create();
        }, Blank);
        Blank.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('✕');
            Text.fontSize(18);
            Text.fontColor('#999999');
            Text.onClick(() => {
                this.showReAuth = false;
            });
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('为保护账号安全，本次登录需要进行短信二次认证');
            Text.fontSize(13);
            Text.fontColor('#667085');
            Text.lineHeight(20);
            Text.width('100%');
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.reAuthMsg.length > 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(this.reAuthMsg);
                        Text.fontSize(13);
                        Text.fontColor('#3f5f90');
                        Text.margin({ top: 8 });
                        Text.width('100%');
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
            TextInput.create({ placeholder: '请输入 6 位验证码', text: this.reAuthCode });
            TextInput.width('100%');
            TextInput.height(44);
            TextInput.fontSize(16);
            TextInput.type(InputType.Number);
            TextInput.maxLength(6);
            TextInput.backgroundColor('#f7f7ff');
            TextInput.borderRadius(8);
            TextInput.padding({ left: 12, right: 12 });
            TextInput.margin({ top: 12 });
            TextInput.onChange((value: string) => {
                this.reAuthCode = value;
            });
        }, TextInput);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.reAuthError.length > 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(this.reAuthError);
                        Text.fontSize(13);
                        Text.fontColor('#e15759');
                        Text.margin({ top: 8 });
                        Text.width('100%');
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
            Row.width('100%');
            Row.margin({ top: 14 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel(this.reAuthCountdown > 0 ? this.reAuthCountdown.toString() + 's 后重发' : '发送验证码');
            Button.height(38);
            Button.fontSize(13);
            Button.backgroundColor(this.reAuthCountdown > 0 ? '#C0C8D4' : '#3f5f90');
            Button.fontColor('#ffffff');
            Button.layoutWeight(1);
            Button.enabled(this.reAuthCountdown === 0 && !this.reAuthSending);
            Button.onClick(() => {
                this.hideKeyboard();
                this.sendReAuthSms();
            });
        }, Button);
        Button.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel(this.reAuthSubmitting ? '验证中...' : '确认');
            Button.height(38);
            Button.fontSize(14);
            Button.backgroundColor('#3f5f90');
            Button.fontColor('#ffffff');
            Button.layoutWeight(1);
            Button.margin({ left: 10 });
            Button.enabled(!this.reAuthSubmitting);
            Button.onClick(() => {
                this.hideKeyboard();
                this.doReAuthSubmit();
            });
        }, Button);
        Button.pop();
        Row.pop();
        Column.pop();
        Scroll.pop();
        Column.pop();
    }
    private finishLogin(): void {
        setTimeout(async () => {
            try {
                await this.getUIContext().getRouter().replaceUrl({ url: 'pages/MainTabs' });
            }
            catch (e) {
                hilog.error(0x0000, 'Login', 'replaceUrl failed: %{public}s', JSON.stringify(e));
                ToastUtil.show('页面跳转失败：' + String(e));
                // 兜底：使用兼容路由 API 再试一次
                try {
                    router.replaceUrl({ url: 'pages/MainTabs' });
                }
                catch (e2) {
                    hilog.error(0x0000, 'Login', 'fallback replaceUrl failed: %{public}s', JSON.stringify(e2));
                }
            }
        }, 400);
    }
    toForm(): void {
        this.showCaptcha = false;
        this.isSubmitting = false;
    }
    resetCaptcha(msg: string): void {
        this.tracks = [];
        this.sliderLeftPx = 0;
        this.captchaError = msg;
        this.isSubmitting = false;
    }
    private handleTouch(event: TouchEvent): void {
        if (this.isSubmitting) {
            return;
        }
        if (event.type === TouchType.Down) {
            const touch: TouchObject = event.touches[0];
            this.activePointer = touch.id;
            this.dragStartX = touch.x;
            this.lastRecordTime = Date.now();
            this.tracks = [{ a: 0, b: 0, c: 0 }];
            this.lastTrackA = 0;
            this.lastTrackB = 0;
            this.captchaError = '';
        }
        else if (event.type === TouchType.Move) {
            const touch: TouchObject | undefined = event.touches.find((t: TouchObject) => t.id === this.activePointer);
            if (touch === undefined) {
                return;
            }
            const dx: number = touch.x - this.dragStartX;
            if (dx < 0 || dx > this.dragLimit) {
                return;
            }
            this.sliderLeftPx = dx;
            const now: number = Date.now();
            const elapsed: number = now - this.lastRecordTime;
            if (elapsed < this.RECORD_INTERVAL_MS) {
                return;
            }
            const a: number = Math.round(dx);
            const b: number = Math.round(0);
            const dist: number = (a - this.lastTrackA) * (a - this.lastTrackA) + (b - this.lastTrackB) * (b - this.lastTrackB);
            if (dist < this.RECORD_DISTANCE_PX * this.RECORD_DISTANCE_PX) {
                return;
            }
            this.tracks.push({ a: a, b: b, c: elapsed });
            this.lastTrackA = a;
            this.lastTrackB = b;
            this.lastRecordTime = now;
        }
        else if (event.type === TouchType.Up || event.type === TouchType.Cancel) {
            this.activePointer = -1;
            if (event.type === TouchType.Up && this.tracks.length > 0) {
                const finalDx: number = this.sliderLeftPx;
                this.tracks.push({ a: Math.round(finalDx), b: 0, c: Date.now() - this.lastRecordTime });
                this.doSubmit();
            }
        }
    }
    private async bytesToPixelMap(data: Uint8Array): Promise<image.PixelMap> {
        const buffer: ArrayBuffer = data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength);
        const imageSource: image.ImageSource = image.createImageSource(buffer);
        const opts: image.DecodingOptions = { desiredSize: { width: 280, height: 155 } };
        const pm: image.PixelMap = await imageSource.createPixelMap(opts);
        return pm;
    }
    private thumbOffset(): number {
        return Math.max(0, Math.min(this.sliderLeftPx - 1, 280 - this.THUMB_SIZE));
    }
    loginForm(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.width('100%');
            Column.alignItems(HorizontalAlign.Center);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Image.create({ "id": 16777361, "type": 20000, params: [], "bundleName": "com.lqsy.xdyou", "moduleName": "entry" });
            Image.width(84);
            Image.height(84);
            Image.borderRadius(18);
            Image.objectFit(ImageFit.Contain);
            Image.margin({ top: 20, bottom: 10 });
        }, Image);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create({ "id": 16777216, "type": 10003, params: [], "bundleName": "com.lqsy.xdyou", "moduleName": "entry" });
            Text.fontSize(26);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor('#182431');
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create({ "id": 16777236, "type": 10003, params: [], "bundleName": "com.lqsy.xdyou", "moduleName": "entry" });
            Text.fontSize(14);
            Text.fontColor('#99182431');
            Text.margin({ top: 6, bottom: 32 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            TextInput.create({ placeholder: { "id": 16777227, "type": 10003, params: [], "bundleName": "com.lqsy.xdyou", "moduleName": "entry" }, text: this.username });
            TextInput.width('88%');
            TextInput.height(46);
            TextInput.fontSize(16);
            TextInput.type(InputType.Number);
            TextInput.maxLength(20);
            TextInput.placeholderColor('#99182431');
            TextInput.backgroundColor('#f1f3f5');
            TextInput.borderRadius(10);
            TextInput.padding({ left: 14, right: 14 });
            TextInput.onChange((value: string) => {
                this.username = value;
            });
        }, TextInput);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            TextInput.create({ placeholder: { "id": 16777240, "type": 10003, params: [], "bundleName": "com.lqsy.xdyou", "moduleName": "entry" }, text: this.password });
            TextInput.width('88%');
            TextInput.height(46);
            TextInput.fontSize(16);
            TextInput.type(this.passwordVisible ? InputType.Normal : InputType.Password);
            TextInput.placeholderColor('#99182431');
            TextInput.backgroundColor('#f1f3f5');
            TextInput.borderRadius(10);
            TextInput.padding({ left: 14, right: 14 });
            TextInput.margin({ top: 12 });
            TextInput.onChange((value: string) => {
                this.password = value;
            });
        }, TextInput);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.width('88%');
            Row.margin({ top: 12 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('忘记密码');
            Text.fontSize(14);
            Text.fontColor('#007DFF');
            Text.onClick(() => {
                ToastUtil.show('请访问 ids.xidian.edu.cn 找回密码');
            });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Blank.create();
        }, Blank);
        Blank.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('游客模式');
            Text.fontSize(14);
            Text.fontColor('#007DFF');
            Text.onClick(() => {
                PreferenceUtil.putBool('is_guest', true);
                PreferenceUtil.delete('is_logged_in');
                this.finishLogin();
            });
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel('登 录', { type: ButtonType.Capsule });
            Button.width('88%');
            Button.height(46);
            Button.fontSize(17);
            Button.fontWeight(FontWeight.Medium);
            Button.fontColor('#ffffff');
            Button.backgroundColor('#3f5f90');
            Button.margin({ top: 36 });
            Button.enabled(!this.isSubmitting);
            Button.onClick(() => {
                this.hideKeyboard();
                this.doLogin();
            });
        }, Button);
        Button.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.isSubmitting) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create();
                        Row.margin({ top: 16 });
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        LoadingProgress.create();
                        LoadingProgress.width(20);
                        LoadingProgress.height(20);
                        LoadingProgress.color('#3f5f90');
                    }, LoadingProgress);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(this.statusText.length > 0 ? this.statusText : '正在登录...');
                        Text.fontSize(13);
                        Text.fontColor('#667085');
                        Text.margin({ left: 8 });
                    }, Text);
                    Text.pop();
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
            Text.create('登录信息仅保存在本设备');
            Text.fontSize(11);
            Text.fontColor('#BBBBBB');
            Text.margin({ top: 28 });
        }, Text);
        Text.pop();
        Column.pop();
    }
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Stack.create();
            Stack.width('100%');
            Stack.height('100%');
        }, Stack);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Scroll.create();
            Scroll.width('100%');
            Scroll.height('100%');
            Scroll.backgroundColor('#fefefe');
            Scroll.scrollBar(BarState.Off);
        }, Scroll);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.width('100%');
        }, Column);
        this.loginForm.bind(this)();
        Column.pop();
        Scroll.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.showCaptcha) {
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
                        Column.backgroundColor(0x99000000);
                    }, Column);
                    Column.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.width(320);
                        Column.padding(20);
                        Column.backgroundColor('#ffffff');
                        Column.borderRadius(16);
                        Column.alignItems(HorizontalAlign.Center);
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create();
                        Row.width('100%');
                        Row.margin({ bottom: 14 });
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('安全验证');
                        Text.fontSize(16);
                        Text.fontWeight(FontWeight.Bold);
                        Text.fontColor('#182431');
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Blank.create();
                    }, Blank);
                    Blank.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('✕');
                        Text.fontSize(18);
                        Text.fontColor('#999999');
                        Text.onClick(() => {
                            this.toForm();
                        });
                    }, Text);
                    Text.pop();
                    Row.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        If.create();
                        if (this.isSubmitting) {
                            this.ifElseBranchUpdateFunction(0, () => {
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    LoadingProgress.create();
                                    LoadingProgress.width(44);
                                    LoadingProgress.height(44);
                                    LoadingProgress.color('#3f5f90');
                                    LoadingProgress.margin({ top: 56, bottom: 56 });
                                }, LoadingProgress);
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Text.create(this.statusText.length > 0 ? this.statusText : '请稍候...');
                                    Text.fontSize(14);
                                    Text.fontColor('#667085');
                                }, Text);
                                Text.pop();
                            });
                        }
                        else {
                            this.ifElseBranchUpdateFunction(1, () => {
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Stack.create({ alignContent: Alignment.TopStart });
                                    Stack.width(280);
                                    Stack.height(155);
                                    Stack.borderRadius(8);
                                    Stack.clip(true);
                                    Stack.backgroundColor('#F0F0F0');
                                }, Stack);
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    If.create();
                                    if (this.puzzleBigPm !== null) {
                                        this.ifElseBranchUpdateFunction(0, () => {
                                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                                Image.create(this.puzzleBigPm);
                                                Image.width(280);
                                                Image.height(155);
                                                Image.objectFit(ImageFit.Fill);
                                            }, Image);
                                        });
                                    }
                                    else {
                                        this.ifElseBranchUpdateFunction(1, () => {
                                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                                Row.create();
                                                Row.width(280);
                                                Row.height(155);
                                                Row.backgroundColor('#F5F5F5');
                                            }, Row);
                                            Row.pop();
                                        });
                                    }
                                }, If);
                                If.pop();
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    If.create();
                                    if (this.puzzleSmallPm !== null) {
                                        this.ifElseBranchUpdateFunction(0, () => {
                                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                                Image.create(this.puzzleSmallPm);
                                                Image.width(44);
                                                Image.height(155);
                                                Image.objectFit(ImageFit.Fill);
                                                Image.offset({ x: this.sliderLeftPx, y: 0 });
                                            }, Image);
                                        });
                                    }
                                    else {
                                        this.ifElseBranchUpdateFunction(1, () => {
                                        });
                                    }
                                }, If);
                                If.pop();
                                Stack.pop();
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Stack.create({ alignContent: Alignment.TopStart });
                                    Stack.width(280);
                                    Stack.height(this.THUMB_SIZE + 10);
                                    Stack.margin({ top: 33 });
                                    Stack.hitTestBehavior(HitTestMode.Default);
                                    Stack.onTouch((event: TouchEvent) => {
                                        this.handleTouch(event);
                                    });
                                }, Stack);
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Row.create();
                                    Row.width(280);
                                    Row.height(10);
                                    Row.backgroundColor('#E0E0E0');
                                    Row.borderRadius(5);
                                }, Row);
                                Row.pop();
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Row.create();
                                    Row.width(Math.min(this.sliderLeftPx + 4, 280));
                                    Row.height(10);
                                    Row.backgroundColor('#3f5f90');
                                    Row.borderRadius(5);
                                }, Row);
                                Row.pop();
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Row.create();
                                    Row.width(this.THUMB_SIZE);
                                    Row.height(this.THUMB_SIZE);
                                    Row.borderRadius(21);
                                    Row.backgroundColor('#3f5f90');
                                    Row.justifyContent(FlexAlign.Center);
                                    Row.shadow({ radius: 6, color: '#00000030', offsetY: 2 });
                                    Row.offset({ x: this.thumbOffset(), y: -16 });
                                }, Row);
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Text.create('→');
                                    Text.fontSize(18);
                                    Text.fontColor('#fefefe');
                                    Text.fontWeight(FontWeight.Bold);
                                }, Text);
                                Text.pop();
                                Row.pop();
                                Stack.pop();
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    If.create();
                                    if (this.captchaError.length > 0) {
                                        this.ifElseBranchUpdateFunction(0, () => {
                                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                                Text.create(this.captchaError);
                                                Text.fontSize(13);
                                                Text.fontColor('#FF6B6B');
                                                Text.margin({ top: 12 });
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
                                    Text.create(this.statusText.length > 0 ? this.statusText : '请按住滑块拖动到合适位置');
                                    Text.fontSize(12);
                                    Text.fontColor('#999999');
                                    Text.margin({ top: 14 });
                                }, Text);
                                Text.pop();
                            });
                        }
                    }, If);
                    If.pop();
                    Column.pop();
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
            if (this.showReAuth) {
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
                        Column.backgroundColor(0x99000000);
                    }, Column);
                    Column.pop();
                    this.reAuthDialog.bind(this)();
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
    static getEntryName(): string {
        return "Login";
    }
}
registerNamedRoute(() => new Login(undefined, {}), "", { bundleName: "com.lqsy.xdyou", moduleName: "entry", pagePath: "pages/Login", pageFullPath: "entry/src/main/ets/pages/Login", integratedHsp: "false", moduleType: "followWithHap" });
