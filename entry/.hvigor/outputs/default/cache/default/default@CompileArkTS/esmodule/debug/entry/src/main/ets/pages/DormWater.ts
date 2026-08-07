if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface DormWater_Params {
    loggedIn?: boolean;
    phone?: string;
    imageCode?: string;
    smsCode?: string;
    captchaPm?: image.PixelMap | null;
    devices?: DormWaterDevice[];
    loading?: boolean;
    countdown?: number;
    service?: DormWaterService;
    timerId?: number;
}
import router from "@ohos:router";
import image from "@ohos:multimedia.image";
import util from "@ohos:util";
import { DormWaterService } from "@normalized:N&&&entry/src/main/ets/services/DormWaterService&";
import type { DormWaterDevice, CaptchaData } from "@normalized:N&&&entry/src/main/ets/services/DormWaterService&";
import { PreferenceUtil } from "@normalized:N&&&entry/src/main/ets/common/database/PreferenceUtil&";
import { ToastUtil } from "@normalized:N&&&entry/src/main/ets/common/utils/ToastUtil&";
class DormWater extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__loggedIn = new ObservedPropertySimplePU(false, this, "loggedIn");
        this.__phone = new ObservedPropertySimplePU('', this, "phone");
        this.__imageCode = new ObservedPropertySimplePU('', this, "imageCode");
        this.__smsCode = new ObservedPropertySimplePU('', this, "smsCode");
        this.__captchaPm = new ObservedPropertyObjectPU(null, this, "captchaPm");
        this.__devices = new ObservedPropertyObjectPU([], this, "devices");
        this.__loading = new ObservedPropertySimplePU(false, this, "loading");
        this.__countdown = new ObservedPropertySimplePU(0, this, "countdown");
        this.service = DormWaterService.getInstance();
        this.timerId = -1;
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: DormWater_Params) {
        if (params.loggedIn !== undefined) {
            this.loggedIn = params.loggedIn;
        }
        if (params.phone !== undefined) {
            this.phone = params.phone;
        }
        if (params.imageCode !== undefined) {
            this.imageCode = params.imageCode;
        }
        if (params.smsCode !== undefined) {
            this.smsCode = params.smsCode;
        }
        if (params.captchaPm !== undefined) {
            this.captchaPm = params.captchaPm;
        }
        if (params.devices !== undefined) {
            this.devices = params.devices;
        }
        if (params.loading !== undefined) {
            this.loading = params.loading;
        }
        if (params.countdown !== undefined) {
            this.countdown = params.countdown;
        }
        if (params.service !== undefined) {
            this.service = params.service;
        }
        if (params.timerId !== undefined) {
            this.timerId = params.timerId;
        }
    }
    updateStateVars(params: DormWater_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__loggedIn.purgeDependencyOnElmtId(rmElmtId);
        this.__phone.purgeDependencyOnElmtId(rmElmtId);
        this.__imageCode.purgeDependencyOnElmtId(rmElmtId);
        this.__smsCode.purgeDependencyOnElmtId(rmElmtId);
        this.__captchaPm.purgeDependencyOnElmtId(rmElmtId);
        this.__devices.purgeDependencyOnElmtId(rmElmtId);
        this.__loading.purgeDependencyOnElmtId(rmElmtId);
        this.__countdown.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__loggedIn.aboutToBeDeleted();
        this.__phone.aboutToBeDeleted();
        this.__imageCode.aboutToBeDeleted();
        this.__smsCode.aboutToBeDeleted();
        this.__captchaPm.aboutToBeDeleted();
        this.__devices.aboutToBeDeleted();
        this.__loading.aboutToBeDeleted();
        this.__countdown.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __loggedIn: ObservedPropertySimplePU<boolean>;
    get loggedIn() {
        return this.__loggedIn.get();
    }
    set loggedIn(newValue: boolean) {
        this.__loggedIn.set(newValue);
    }
    private __phone: ObservedPropertySimplePU<string>;
    get phone() {
        return this.__phone.get();
    }
    set phone(newValue: string) {
        this.__phone.set(newValue);
    }
    private __imageCode: ObservedPropertySimplePU<string>;
    get imageCode() {
        return this.__imageCode.get();
    }
    set imageCode(newValue: string) {
        this.__imageCode.set(newValue);
    }
    private __smsCode: ObservedPropertySimplePU<string>;
    get smsCode() {
        return this.__smsCode.get();
    }
    set smsCode(newValue: string) {
        this.__smsCode.set(newValue);
    }
    private __captchaPm: ObservedPropertyObjectPU<image.PixelMap | null>;
    get captchaPm() {
        return this.__captchaPm.get();
    }
    set captchaPm(newValue: image.PixelMap | null) {
        this.__captchaPm.set(newValue);
    }
    private __devices: ObservedPropertyObjectPU<DormWaterDevice[]>;
    get devices() {
        return this.__devices.get();
    }
    set devices(newValue: DormWaterDevice[]) {
        this.__devices.set(newValue);
    }
    private __loading: ObservedPropertySimplePU<boolean>;
    get loading() {
        return this.__loading.get();
    }
    set loading(newValue: boolean) {
        this.__loading.set(newValue);
    }
    private __countdown: ObservedPropertySimplePU<number>;
    get countdown() {
        return this.__countdown.get();
    }
    set countdown(newValue: number) {
        this.__countdown.set(newValue);
    }
    private service: DormWaterService;
    private timerId: number;
    aboutToAppear(): void {
        this.loggedIn = this.service.isLoggedIn();
        this.phone = PreferenceUtil.getString('dorm_water_phone');
        if (this.loggedIn) {
            this.loadDevices();
        }
        else {
            this.loadCaptcha();
        }
    }
    aboutToDisappear(): void {
        if (this.timerId !== -1) {
            clearInterval(this.timerId);
            this.timerId = -1;
        }
    }
    private async loadCaptcha(): Promise<void> {
        try {
            const data: CaptchaData = await this.service.getCaptcha();
            this.captchaPm = await this.base64ToPixelMap(data.imageBase64);
        }
        catch (e) {
            ToastUtil.show('验证码获取失败');
        }
    }
    private async base64ToPixelMap(base64: string): Promise<image.PixelMap> {
        const helper = new util.Base64Helper();
        const bytes: Uint8Array = helper.decodeSync(base64);
        const buffer: ArrayBuffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
        const source: image.ImageSource = image.createImageSource(buffer);
        const pm: image.PixelMap = await source.createPixelMap();
        return pm;
    }
    private sendSms(): void {
        if (this.phone.length === 0) {
            ToastUtil.show('请输入手机号');
            return;
        }
        if (this.imageCode.length === 0) {
            ToastUtil.show('请输入图形验证码');
            return;
        }
        this.loading = true;
        this.service.sendSmsCode(this.phone, this.imageCode).then((msg: string) => {
            ToastUtil.show(msg);
            PreferenceUtil.putString('dorm_water_phone', this.phone);
            this.countdown = 60;
            this.timerId = setInterval(() => {
                this.countdown--;
                if (this.countdown <= 0 && this.timerId !== -1) {
                    clearInterval(this.timerId);
                    this.timerId = -1;
                }
            }, 1000);
        }).catch((e: Error) => {
            ToastUtil.show(String(e));
            this.loadCaptcha();
        }).finally(() => {
            this.loading = false;
        });
    }
    private doLogin(): void {
        if (this.smsCode.length === 0) {
            ToastUtil.show('请输入短信验证码');
            return;
        }
        this.loading = true;
        this.service.login(this.phone, this.smsCode).then(() => {
            ToastUtil.show('登录成功');
            this.loggedIn = true;
            this.loadDevices();
        }).catch((e: Error) => {
            ToastUtil.show(String(e));
        }).finally(() => {
            this.loading = false;
        });
    }
    private async loadDevices(): Promise<void> {
        this.loading = true;
        try {
            this.devices = await this.service.getDeviceList();
        }
        catch (e) {
            ToastUtil.show(String(e));
            this.loggedIn = false;
        }
        this.loading = false;
    }
    private operate(deviceId: string, start: boolean): void {
        if (start) {
            this.service.startWater(deviceId).then(() => {
                ToastUtil.show('已启动接水');
            }).catch((e: Error) => {
                ToastUtil.show(String(e));
            });
        }
        else {
            this.service.endWater(deviceId).then(() => {
                ToastUtil.show('已停止接水');
            }).catch((e: Error) => {
                ToastUtil.show(String(e));
            });
        }
    }
    private logout(): void {
        this.service.logout();
        this.loggedIn = false;
        this.loadCaptcha();
    }
    loginForm(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.width('88%');
            Column.padding(20);
            Column.backgroundColor('#ffffff');
            Column.borderRadius(16);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('登录宿舍水机');
            Text.fontSize(16);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor('#182431');
            Text.margin({ bottom: 16 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            TextInput.create({ placeholder: '请输入手机号', text: this.phone });
            TextInput.width('100%');
            TextInput.height(44);
            TextInput.fontSize(15);
            TextInput.type(InputType.Number);
            TextInput.backgroundColor('#f1f3f5');
            TextInput.borderRadius(8);
            TextInput.padding({ left: 12, right: 12 });
            TextInput.onChange((value: string) => {
                this.phone = value;
            });
        }, TextInput);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.width('100%');
            Row.margin({ top: 10 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            TextInput.create({ placeholder: '图形验证码', text: this.imageCode });
            TextInput.height(44);
            TextInput.fontSize(15);
            TextInput.backgroundColor('#f1f3f5');
            TextInput.borderRadius(8);
            TextInput.padding({ left: 12, right: 12 });
            TextInput.layoutWeight(1);
            TextInput.onChange((value: string) => {
                this.imageCode = value;
            });
        }, TextInput);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.captchaPm !== null) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Image.create(this.captchaPm);
                        Image.width(160);
                        Image.height(44);
                        Image.borderRadius(8);
                        Image.margin({ left: 10 });
                        Image.onClick(() => {
                            this.loadCaptcha();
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
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.width('100%');
            Row.margin({ top: 10 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            TextInput.create({ placeholder: '短信验证码', text: this.smsCode });
            TextInput.height(44);
            TextInput.fontSize(15);
            TextInput.type(InputType.Number);
            TextInput.backgroundColor('#f1f3f5');
            TextInput.borderRadius(8);
            TextInput.padding({ left: 12, right: 12 });
            TextInput.layoutWeight(1);
            TextInput.onChange((value: string) => {
                this.smsCode = value;
            });
        }, TextInput);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel(this.countdown > 0 ? this.countdown.toString() + 's' : '发送验证码');
            Button.height(40);
            Button.fontSize(13);
            Button.backgroundColor(this.countdown > 0 ? '#C0C8D4' : '#3f5f90');
            Button.fontColor('#ffffff');
            Button.margin({ left: 10 });
            Button.enabled(this.countdown === 0 && !this.loading);
            Button.onClick(() => {
                this.sendSms();
            });
        }, Button);
        Button.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel('登 录');
            Button.width('100%');
            Button.height(44);
            Button.fontSize(16);
            Button.backgroundColor('#3f5f90');
            Button.fontColor('#ffffff');
            Button.margin({ top: 18 });
            Button.enabled(!this.loading);
            Button.onClick(() => {
                this.doLogin();
            });
        }, Button);
        Button.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('验证码登录 · 信息仅保存在本设备');
            Text.fontSize(11);
            Text.fontColor('#99A2AF');
            Text.margin({ top: 14 });
        }, Text);
        Text.pop();
        Column.pop();
    }
    deviceCard(device: DormWaterDevice, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.width('100%');
            Row.height(64);
            Row.padding({ left: 14, right: 14 });
            Row.backgroundColor('#f7f7ff');
            Row.borderRadius(12);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Image.create({ "id": 16777386, "type": 20000, params: [], "bundleName": "com.lqsy.xdyou", "moduleName": "entry" });
            Image.width(30);
            Image.height(30);
            Image.objectFit(ImageFit.Contain);
            Image.margin({ right: 12 });
        }, Image);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(device.name);
            Text.fontSize(15);
            Text.fontColor('#182431');
            Text.layoutWeight(1);
            Text.maxLines(1);
            Text.textOverflow({ overflow: TextOverflow.Ellipsis });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel('开水');
            Button.height(32);
            Button.fontSize(12);
            Button.backgroundColor('#59a14f');
            Button.fontColor('#ffffff');
            Button.margin({ right: 8 });
            Button.onClick(() => {
                this.operate(device.id, true);
            });
        }, Button);
        Button.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel('停水');
            Button.height(32);
            Button.fontSize(12);
            Button.backgroundColor('#e15759');
            Button.fontColor('#ffffff');
            Button.onClick(() => {
                this.operate(device.id, false);
            });
        }, Button);
        Button.pop();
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
            Text.create('宿舍水机');
            Text.fontSize(17);
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor('#182431');
            Text.margin({ left: 12 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Blank.create();
        }, Blank);
        Blank.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.loggedIn) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('退出登录');
                        Text.fontSize(13);
                        Text.fontColor('#e15759');
                        Text.margin({ right: 14 });
                        Text.onClick(() => {
                            this.logout();
                        });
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
            If.create();
            if (!this.loggedIn) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.width('100%');
                        Column.layoutWeight(1);
                        Column.padding({ top: 24 });
                        Column.alignItems(HorizontalAlign.Center);
                    }, Column);
                    this.loginForm.bind(this)();
                    Column.pop();
                });
            }
            else if (this.loading) {
                this.ifElseBranchUpdateFunction(1, () => {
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
                        Text.create('正在加载设备...');
                        Text.fontSize(13);
                        Text.fontColor('#667085');
                        Text.margin({ top: 10 });
                    }, Text);
                    Text.pop();
                    Column.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(2, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.width('100%');
                        Column.layoutWeight(1);
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('我的设备（' + this.devices.length.toString() + '）');
                        Text.fontSize(14);
                        Text.fontWeight(FontWeight.Bold);
                        Text.fontColor('#3f5f90');
                        Text.margin({ left: 16, top: 12, bottom: 8 });
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        If.create();
                        if (this.devices.length === 0) {
                            this.ifElseBranchUpdateFunction(0, () => {
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Text.create('暂无收藏设备，请到 app 中添加');
                                    Text.fontSize(13);
                                    Text.fontColor('#667085');
                                    Text.margin({ top: 40 });
                                }, Text);
                                Text.pop();
                            });
                        }
                        else {
                            this.ifElseBranchUpdateFunction(1, () => {
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    List.create();
                                    List.width('100%');
                                    List.layoutWeight(1);
                                    List.scrollBar(BarState.Off);
                                }, List);
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    ForEach.create();
                                    const forEachItemGenFunction = _item => {
                                        const device = _item;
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
                                                ListItem.margin({ left: 12, right: 12, bottom: 8 });
                                            };
                                            const deepRenderFunction = (elmtId, isInitialRender) => {
                                                itemCreation(elmtId, isInitialRender);
                                                this.deviceCard.bind(this)(device);
                                                ListItem.pop();
                                            };
                                            this.observeComponentCreation2(itemCreation2, ListItem);
                                            ListItem.pop();
                                        }
                                    };
                                    this.forEachUpdateFunction(elmtId, this.devices, forEachItemGenFunction, (device: DormWaterDevice) => device.id, false, false);
                                }, ForEach);
                                ForEach.pop();
                                List.pop();
                            });
                        }
                    }, If);
                    If.pop();
                    Column.pop();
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
        return "DormWater";
    }
}
registerNamedRoute(() => new DormWater(undefined, {}), "", { bundleName: "com.lqsy.xdyou", moduleName: "entry", pagePath: "pages/DormWater", pageFullPath: "entry/src/main/ets/pages/DormWater", integratedHsp: "false", moduleType: "followWithHap" });
