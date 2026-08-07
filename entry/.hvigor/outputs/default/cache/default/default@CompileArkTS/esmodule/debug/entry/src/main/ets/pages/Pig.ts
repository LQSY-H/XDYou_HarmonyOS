if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface Pig_Params {
    images?: PigHubImage[];
    index?: number;
    loading?: boolean;
    errorText?: string;
}
import type common from "@ohos:app.ability.common";
import { PighubSession } from "@normalized:N&&&entry/src/main/ets/services/PighubSession&";
import type { PigHubImage } from "@normalized:N&&&entry/src/main/ets/services/PighubSession&";
export default class Pig extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__images = new ObservedPropertyObjectPU([], this, "images");
        this.__index = new ObservedPropertySimplePU(0, this, "index");
        this.__loading = new ObservedPropertySimplePU(true, this, "loading");
        this.__errorText = new ObservedPropertySimplePU('', this, "errorText");
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: Pig_Params) {
        if (params.images !== undefined) {
            this.images = params.images;
        }
        if (params.index !== undefined) {
            this.index = params.index;
        }
        if (params.loading !== undefined) {
            this.loading = params.loading;
        }
        if (params.errorText !== undefined) {
            this.errorText = params.errorText;
        }
    }
    updateStateVars(params: Pig_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__images.purgeDependencyOnElmtId(rmElmtId);
        this.__index.purgeDependencyOnElmtId(rmElmtId);
        this.__loading.purgeDependencyOnElmtId(rmElmtId);
        this.__errorText.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__images.aboutToBeDeleted();
        this.__index.aboutToBeDeleted();
        this.__loading.aboutToBeDeleted();
        this.__errorText.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __images: ObservedPropertyObjectPU<PigHubImage[]>;
    get images() {
        return this.__images.get();
    }
    set images(newValue: PigHubImage[]) {
        this.__images.set(newValue);
    }
    private __index: ObservedPropertySimplePU<number>;
    get index() {
        return this.__index.get();
    }
    set index(newValue: number) {
        this.__index.set(newValue);
    }
    private __loading: ObservedPropertySimplePU<boolean>;
    get loading() {
        return this.__loading.get();
    }
    set loading(newValue: boolean) {
        this.__loading.set(newValue);
    }
    private __errorText: ObservedPropertySimplePU<string>;
    get errorText() {
        return this.__errorText.get();
    }
    set errorText(newValue: string) {
        this.__errorText.set(newValue);
    }
    aboutToAppear(): void {
        this.loadData();
    }
    private async loadData(): Promise<void> {
        this.loading = true;
        this.errorText = '';
        try {
            this.images = await PighubSession.getInstance().getPigImages();
            if (this.images.length === 0) {
                this.errorText = '暂时没有猪图';
            }
            else {
                this.index = Math.floor(Math.random() * this.images.length);
            }
        }
        catch (e) {
            this.errorText = String(e);
        }
        this.loading = false;
    }
    private changePig(): void {
        if (this.images.length > 1) {
            let next: number = this.index;
            while (next === this.index) {
                next = Math.floor(Math.random() * this.images.length);
            }
            this.index = next;
        }
    }
    private savePig(): void {
        if (this.images.length === 0) {
            return;
        }
        try {
            const ctx = this.getUIContext().getHostContext() as common.UIAbilityContext;
            if (ctx) {
                ctx.openLink(this.images[this.index].url);
            }
        }
        catch (e) {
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
            Row.height(52);
            Row.backgroundColor('#fefefe');
            Row.shadow({ radius: 3, color: '#0A000000', offsetY: 1 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('猪图鉴赏');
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
            Image.create({ "id": 16777376, "type": 20000, params: [], "bundleName": "com.lqsy.xdyou", "moduleName": "entry" });
            Image.width(24);
            Image.height(24);
            Image.objectFit(ImageFit.Contain);
            Image.margin({ right: 18 });
            Image.onClick(() => {
                this.loadData();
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
                    Column.pop();
                });
            }
            else if (this.errorText.length > 0 || this.images.length === 0) {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.width('100%');
                        Column.layoutWeight(1);
                        Column.justifyContent(FlexAlign.Center);
                        Column.padding({ left: 24, right: 24 });
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('本程序将开发一个新主页，目前先用猪图秀占位，玩得愉快');
                        Text.fontSize(13);
                        Text.fontColor('#667085');
                        Text.textAlign(TextAlign.Center);
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Image.create({ "id": 16777368, "type": 20000, params: [], "bundleName": "com.lqsy.xdyou", "moduleName": "entry" });
                        Image.width(48);
                        Image.height(48);
                        Image.objectFit(ImageFit.Contain);
                        Image.margin({ top: 12 });
                    }, Image);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('Failed to fetch a pig :(');
                        Text.fontSize(13);
                        Text.fontColor('#667085');
                        Text.textAlign(TextAlign.Center);
                        Text.margin({ top: 12 });
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Button.createWithLabel('Try Again');
                        Button.fontSize(14);
                        Button.height(40);
                        Button.backgroundColor('#3f5f90');
                        Button.fontColor('#ffffff');
                        Button.margin({ top: 16 });
                        Button.onClick(() => {
                            this.loadData();
                        });
                    }, Button);
                    Button.pop();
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
                        Text.create('本程序将开发一个新主页，目前先用猪图秀占位，玩得愉快');
                        Text.fontSize(13);
                        Text.fontColor('#667085');
                        Text.textAlign(TextAlign.Center);
                        Text.margin({ top: 16 });
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.width('80%');
                        Column.aspectRatio(1);
                        Column.clip(true);
                        Column.borderRadius(12);
                        Column.margin({ top: 16 });
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Image.create(this.images[this.index].url);
                        Image.width('100%');
                        Image.height('100%');
                        Image.objectFit(ImageFit.Contain);
                    }, Image);
                    Column.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(this.images[this.index].title.length > 0 ? this.images[this.index].title : '无标题');
                        Text.fontSize(16);
                        Text.fontWeight(FontWeight.Medium);
                        Text.fontColor('#182431');
                        Text.textAlign(TextAlign.Center);
                        Text.margin({ top: 8, left: 24, right: 24 });
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Button.createWithLabel('Change A Pig');
                        Button.fontSize(14);
                        Button.height(42);
                        Button.backgroundColor('#fefefe');
                        Button.fontColor('#3f5f90');
                        Button.border({ width: 1, color: '#3f5f90' });
                        Button.margin({ top: 24 });
                        Button.onClick(() => {
                            this.changePig();
                        });
                    }, Button);
                    Button.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Button.createWithLabel('Save this Pig');
                        Button.fontSize(14);
                        Button.height(42);
                        Button.backgroundColor('#fefefe');
                        Button.fontColor('#3f5f90');
                        Button.border({ width: 1, color: '#3f5f90' });
                        Button.margin({ top: 12 });
                        Button.onClick(() => {
                            this.savePig();
                        });
                    }, Button);
                    Button.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Blank.create();
                        Blank.height(20);
                    }, Blank);
                    Blank.pop();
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
}
