if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface Library_Params {
    currentTabIndex?: number;
    loans?: LoanItem[];
    loadingLoans?: boolean;
    loanError?: string;
    renewingId?: number;
    keyword?: string;
    searchField?: string;
    fieldLabel?: string;
    books?: SearchBookItem[];
    searching?: boolean;
    hasSearched?: boolean;
    searchError?: string;
    showFieldDialog?: boolean;
    showBookDetail?: boolean;
    detailBook?: SearchBookItem | null;
    searchFields?: string[][];
}
import router from "@ohos:router";
import { CasLoginService } from "@normalized:N&&&entry/src/main/ets/services/CasLoginService&";
import type { LibraryAuthResult } from "@normalized:N&&&entry/src/main/ets/services/CasLoginService&";
import { LibspSessionService } from "@normalized:N&&&entry/src/main/ets/services/LibspSessionService&";
import type { LibspSession } from "@normalized:N&&&entry/src/main/ets/services/LibspSessionService&";
import { HttpUtil } from "@normalized:N&&&entry/src/main/ets/common/network/HttpUtil&";
import type { HttpResponse } from "@normalized:N&&&entry/src/main/ets/common/network/HttpUtil&";
import { ToastUtil } from "@normalized:N&&&entry/src/main/ets/common/utils/ToastUtil&";
class LoanItem {
    title: string = '';
    author: string = '';
    loanDate: string = '';
    normReturnDate: string = '';
    imageUrl: string = '';
    loanId: number = 0;
    callNo: string = '';
    phyLibName: string = '';
    renewTimes: number = 0;
    surplusRenewTimes: number = 0;
}
class SearchBookItem {
    title: string = '';
    author: string = '';
    publisher: string = '';
    publishYear: string = '';
    isbn: string = '';
    callNo: string = '';
    docNumber: string = '';
    imageUrl: string = '';
    physicalCount: number = 0;
    onShelfCount: number = 0;
    canBorrow: number = 0;
}
class LoanListReq {
    page: number = 1;
    rows: number = 999;
    searchType: number = 1;
    searchContent: string = '';
    sortType: number = 0;
    startDate: string | null = null;
    endDate: string | null = null;
}
class RenewReq {
    loanIds: number[] = [];
}
const LIB_GROUP_CODE: string = '200755';
const LIB_BASE: string = 'https://findxidian.libsp.cn';
class Library extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__currentTabIndex = new ObservedPropertySimplePU(0, this, "currentTabIndex");
        this.__loans = new ObservedPropertyObjectPU([], this, "loans");
        this.__loadingLoans = new ObservedPropertySimplePU(true, this, "loadingLoans");
        this.__loanError = new ObservedPropertySimplePU('', this, "loanError");
        this.__renewingId = new ObservedPropertySimplePU(-1, this, "renewingId");
        this.__keyword = new ObservedPropertySimplePU('', this, "keyword");
        this.__searchField = new ObservedPropertySimplePU('keyWord', this, "searchField");
        this.__fieldLabel = new ObservedPropertySimplePU('任意词', this, "fieldLabel");
        this.__books = new ObservedPropertyObjectPU([], this, "books");
        this.__searching = new ObservedPropertySimplePU(false, this, "searching");
        this.__hasSearched = new ObservedPropertySimplePU(false, this, "hasSearched");
        this.__searchError = new ObservedPropertySimplePU('', this, "searchError");
        this.__showFieldDialog = new ObservedPropertySimplePU(false, this, "showFieldDialog");
        this.__showBookDetail = new ObservedPropertySimplePU(false, this, "showBookDetail");
        this.__detailBook = new ObservedPropertyObjectPU(null, this, "detailBook");
        this.searchFields = [
            ['keyWord', '任意词'],
            ['title', '标题'],
            ['author', '责任者'],
            ['isbn', 'ISBN'],
            ['barcode', '条码号'],
            ['callNo', '索书号']
        ];
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: Library_Params) {
        if (params.currentTabIndex !== undefined) {
            this.currentTabIndex = params.currentTabIndex;
        }
        if (params.loans !== undefined) {
            this.loans = params.loans;
        }
        if (params.loadingLoans !== undefined) {
            this.loadingLoans = params.loadingLoans;
        }
        if (params.loanError !== undefined) {
            this.loanError = params.loanError;
        }
        if (params.renewingId !== undefined) {
            this.renewingId = params.renewingId;
        }
        if (params.keyword !== undefined) {
            this.keyword = params.keyword;
        }
        if (params.searchField !== undefined) {
            this.searchField = params.searchField;
        }
        if (params.fieldLabel !== undefined) {
            this.fieldLabel = params.fieldLabel;
        }
        if (params.books !== undefined) {
            this.books = params.books;
        }
        if (params.searching !== undefined) {
            this.searching = params.searching;
        }
        if (params.hasSearched !== undefined) {
            this.hasSearched = params.hasSearched;
        }
        if (params.searchError !== undefined) {
            this.searchError = params.searchError;
        }
        if (params.showFieldDialog !== undefined) {
            this.showFieldDialog = params.showFieldDialog;
        }
        if (params.showBookDetail !== undefined) {
            this.showBookDetail = params.showBookDetail;
        }
        if (params.detailBook !== undefined) {
            this.detailBook = params.detailBook;
        }
        if (params.searchFields !== undefined) {
            this.searchFields = params.searchFields;
        }
    }
    updateStateVars(params: Library_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__currentTabIndex.purgeDependencyOnElmtId(rmElmtId);
        this.__loans.purgeDependencyOnElmtId(rmElmtId);
        this.__loadingLoans.purgeDependencyOnElmtId(rmElmtId);
        this.__loanError.purgeDependencyOnElmtId(rmElmtId);
        this.__renewingId.purgeDependencyOnElmtId(rmElmtId);
        this.__keyword.purgeDependencyOnElmtId(rmElmtId);
        this.__searchField.purgeDependencyOnElmtId(rmElmtId);
        this.__fieldLabel.purgeDependencyOnElmtId(rmElmtId);
        this.__books.purgeDependencyOnElmtId(rmElmtId);
        this.__searching.purgeDependencyOnElmtId(rmElmtId);
        this.__hasSearched.purgeDependencyOnElmtId(rmElmtId);
        this.__searchError.purgeDependencyOnElmtId(rmElmtId);
        this.__showFieldDialog.purgeDependencyOnElmtId(rmElmtId);
        this.__showBookDetail.purgeDependencyOnElmtId(rmElmtId);
        this.__detailBook.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__currentTabIndex.aboutToBeDeleted();
        this.__loans.aboutToBeDeleted();
        this.__loadingLoans.aboutToBeDeleted();
        this.__loanError.aboutToBeDeleted();
        this.__renewingId.aboutToBeDeleted();
        this.__keyword.aboutToBeDeleted();
        this.__searchField.aboutToBeDeleted();
        this.__fieldLabel.aboutToBeDeleted();
        this.__books.aboutToBeDeleted();
        this.__searching.aboutToBeDeleted();
        this.__hasSearched.aboutToBeDeleted();
        this.__searchError.aboutToBeDeleted();
        this.__showFieldDialog.aboutToBeDeleted();
        this.__showBookDetail.aboutToBeDeleted();
        this.__detailBook.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __currentTabIndex: ObservedPropertySimplePU<number>;
    get currentTabIndex() {
        return this.__currentTabIndex.get();
    }
    set currentTabIndex(newValue: number) {
        this.__currentTabIndex.set(newValue);
    }
    // 借书状态
    private __loans: ObservedPropertyObjectPU<LoanItem[]>;
    get loans() {
        return this.__loans.get();
    }
    set loans(newValue: LoanItem[]) {
        this.__loans.set(newValue);
    }
    private __loadingLoans: ObservedPropertySimplePU<boolean>;
    get loadingLoans() {
        return this.__loadingLoans.get();
    }
    set loadingLoans(newValue: boolean) {
        this.__loadingLoans.set(newValue);
    }
    private __loanError: ObservedPropertySimplePU<string>;
    get loanError() {
        return this.__loanError.get();
    }
    set loanError(newValue: string) {
        this.__loanError.set(newValue);
    }
    private __renewingId: ObservedPropertySimplePU<number>;
    get renewingId() {
        return this.__renewingId.get();
    }
    set renewingId(newValue: number) {
        this.__renewingId.set(newValue);
    }
    // 查询藏书
    private __keyword: ObservedPropertySimplePU<string>;
    get keyword() {
        return this.__keyword.get();
    }
    set keyword(newValue: string) {
        this.__keyword.set(newValue);
    }
    private __searchField: ObservedPropertySimplePU<string>;
    get searchField() {
        return this.__searchField.get();
    }
    set searchField(newValue: string) {
        this.__searchField.set(newValue);
    }
    private __fieldLabel: ObservedPropertySimplePU<string>;
    get fieldLabel() {
        return this.__fieldLabel.get();
    }
    set fieldLabel(newValue: string) {
        this.__fieldLabel.set(newValue);
    }
    private __books: ObservedPropertyObjectPU<SearchBookItem[]>;
    get books() {
        return this.__books.get();
    }
    set books(newValue: SearchBookItem[]) {
        this.__books.set(newValue);
    }
    private __searching: ObservedPropertySimplePU<boolean>;
    get searching() {
        return this.__searching.get();
    }
    set searching(newValue: boolean) {
        this.__searching.set(newValue);
    }
    private __hasSearched: ObservedPropertySimplePU<boolean>;
    get hasSearched() {
        return this.__hasSearched.get();
    }
    set hasSearched(newValue: boolean) {
        this.__hasSearched.set(newValue);
    }
    private __searchError: ObservedPropertySimplePU<string>;
    get searchError() {
        return this.__searchError.get();
    }
    set searchError(newValue: string) {
        this.__searchError.set(newValue);
    }
    private __showFieldDialog: ObservedPropertySimplePU<boolean>;
    get showFieldDialog() {
        return this.__showFieldDialog.get();
    }
    set showFieldDialog(newValue: boolean) {
        this.__showFieldDialog.set(newValue);
    }
    private __showBookDetail: ObservedPropertySimplePU<boolean>;
    get showBookDetail() {
        return this.__showBookDetail.get();
    }
    set showBookDetail(newValue: boolean) {
        this.__showBookDetail.set(newValue);
    }
    private __detailBook: ObservedPropertyObjectPU<SearchBookItem | null>;
    get detailBook() {
        return this.__detailBook.get();
    }
    set detailBook(newValue: SearchBookItem | null) {
        this.__detailBook.set(newValue);
    }
    private readonly searchFields: string[][];
    aboutToAppear(): void {
        this.loadLoans();
    }
    // ==================== 借书状态 ====================
    private async ensureSession(): Promise<LibspSession | null> {
        try {
            if (!LibspSessionService.hasSession()) {
                const auth: LibraryAuthResult | null = await CasLoginService.getInstance().getLibraryAuth();
                if (auth !== null) {
                    await LibspSessionService.saveSession({
                        jwt: auth.token,
                        jwtHeader: 'jwt',
                        groupCode: LIB_GROUP_CODE,
                        userId: auth.userId,
                        libCode: '',
                        allCookies: ''
                    });
                }
            }
            return LibspSessionService.getSession();
        }
        catch (e) {
            return null;
        }
    }
    private async loadLoans(): Promise<void> {
        this.loadingLoans = true;
        this.loanError = '';
        try {
            const session: LibspSession | null = await this.ensureSession();
            if (session === null) {
                this.loanError = '图书馆登录失败，请检查网络或登录状态';
                this.loadingLoans = false;
                return;
            }
            const body: LoanListReq = new LoanListReq();
            const resp: HttpResponse = await LibspSessionService.postJson('/find/loanInfo/loanList', body, session);
            if (resp.statusCode !== 200) {
                this.loanError = '获取借阅信息失败';
                this.loadingLoans = false;
                return;
            }
            const raw: Record<string, Object> = JSON.parse(resp.body) as Record<string, Object>;
            const data: Record<string, Object> = (raw['data'] as Record<string, Object>) || {};
            const rawList: Record<string, Object>[] = (data['searchResult'] as Record<string, Object>[]) || [];
            const list: LoanItem[] = [];
            for (const r of rawList) {
                const row: Record<string, Object> = r as Record<string, Object>;
                const item: LoanItem = new LoanItem();
                item.title = String(row['title'] ?? '');
                item.author = String(row['author'] ?? '');
                item.loanDate = String(row['loanDate'] ?? '');
                item.normReturnDate = String(row['normReturnDate'] ?? '');
                item.imageUrl = String(row['imageUrl'] ?? '');
                item.loanId = Number(row['loanId'] ?? 0);
                item.callNo = String(row['callNo'] ?? '');
                item.phyLibName = String(row['phyLibName'] ?? row['curLibName'] ?? '');
                item.renewTimes = Number(row['renewTimes'] ?? 0);
                item.surplusRenewTimes = Number(row['surplusRenewTimes'] ?? 0);
                if (item.title.length > 0) {
                    list.push(item);
                }
            }
            this.loans = list;
        }
        catch (e) {
            this.loanError = '获取借阅信息失败';
        }
        this.loadingLoans = false;
    }
    private lendDay(item: LoanItem): number {
        const m: RegExpMatchArray | null = item.normReturnDate.match(/^(\d{4})[\/-](\d{1,2})[\/-](\d{1,2})/);
        if (m === null) {
            return 0;
        }
        const t: number = Date.parse(m[1] + '-' + m[2] + '-' + m[3] + 'T00:00:00');
        if (isNaN(t)) {
            return 0;
        }
        return Math.ceil((t - Date.now()) / 86400000);
    }
    private fmtDate(raw: string): string {
        const m: RegExpMatchArray | null = raw.match(/^(\d{4})[\/-](\d{1,2})[\/-](\d{1,2})/);
        if (m === null) {
            return raw;
        }
        return m[2] + '/' + m[3];
    }
    private fmtYear(raw: string): string {
        const m: RegExpMatchArray | null = raw.match(/^(\d{4})/);
        return m === null ? '' : m[1];
    }
    private detailSafe(): SearchBookItem {
        return this.detailBook as SearchBookItem;
    }
    private renew(item: LoanItem): void {
        if (this.lendDay(item) < 0 || this.renewingId !== -1) {
            return;
        }
        this.renewingId = item.loanId;
        this.ensureSession().then((session: LibspSession | null) => {
            if (session === null) {
                ToastUtil.show('续借失败');
                this.renewingId = -1;
                return;
            }
            const body: RenewReq = new RenewReq();
            body.loanIds = [item.loanId];
            LibspSessionService.postJson('/find/lendbook/reNew', body, session).then((resp: HttpResponse) => {
                this.renewingId = -1;
                if (resp.statusCode === 200) {
                    const raw: Record<string, Object> = JSON.parse(resp.body) as Record<string, Object>;
                    if (raw['success'] === true) {
                        ToastUtil.show('续借成功');
                        this.loadLoans();
                    }
                    else {
                        ToastUtil.show('续借失败：' + String(raw['msg'] ?? '未知原因'));
                    }
                }
                else {
                    ToastUtil.show('续借失败');
                }
            }).catch(() => {
                this.renewingId = -1;
                ToastUtil.show('续借失败');
            });
        }).catch(() => {
            this.renewingId = -1;
            ToastUtil.show('续借失败');
        });
    }
    private overdueCount(): number {
        let n: number = 0;
        for (const l of this.loans) {
            if (this.lendDay(l) < 0) {
                n++;
            }
        }
        return n;
    }
    coverImage(url: string, width: number, height: number, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Stack.create({ alignContent: Alignment.Center });
            Stack.width(width);
            Stack.height(height);
        }, Stack);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.width(width);
            Column.height(height);
            Column.backgroundColor('#E8ECF2');
            Column.borderRadius(14);
            Column.justifyContent(FlexAlign.Center);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('📖');
            Text.fontSize(28);
        }, Text);
        Text.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (url.length > 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Image.create(url);
                        Image.width(width);
                        Image.height(height);
                        Image.objectFit(ImageFit.Contain);
                        Image.borderRadius(14);
                        Image.onError(() => {
                            // 加载失败时保留占位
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
        Stack.pop();
    }
    borrowCard(item: LoanItem, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.width('100%');
            Row.padding({ left: 12, right: 12, top: 8, bottom: 8 });
            Row.backgroundColor('#ffffff');
            Row.borderRadius(12);
            Row.clip(true);
        }, Row);
        this.coverImage.bind(this)(item.imageUrl, 88, 125);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Blank.create();
            Blank.width(12);
        }, Blank);
        Blank.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.alignItems(HorizontalAlign.Start);
            Column.layoutWeight(1);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(item.title);
            Text.fontSize(18);
            Text.fontWeight(FontWeight.Medium);
            Text.maxLines(2);
            Text.textOverflow({ overflow: TextOverflow.Ellipsis });
            Text.width('100%');
            Text.margin({ top: 6 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.width('100%');
            Row.margin({ top: 10 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.alignItems(HorizontalAlign.Start);
            Column.layoutWeight(1);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.fmtYear(item.loanDate));
            Text.fontSize(10);
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor('#607D8B');
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.fmtDate(item.loanDate) + ' 借阅');
            Text.fontSize(16);
            Text.fontWeight(FontWeight.Medium);
        }, Text);
        Text.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.alignItems(HorizontalAlign.End);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.fmtYear(item.normReturnDate));
            Text.fontSize(10);
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor('#607D8B');
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.fmtDate(item.normReturnDate) + ' 到期');
            Text.fontSize(16);
            Text.fontWeight(FontWeight.Medium);
        }, Text);
        Text.pop();
        Column.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.width('100%');
            Row.alignItems(VerticalAlign.Bottom);
            Row.margin({ top: 10 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.layoutWeight(1);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(Math.abs(this.lendDay(item)).toString());
            Text.fontSize(24);
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor(this.lendDay(item) < 0 ? '#e15759' : (this.lendDay(item) < 3 ? '#f28e2b' : '#182431'));
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.lendDay(item) < 0 ? ' 天前到期' : ' 天后');
            Text.fontSize(12);
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor('#607D8B');
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel(this.lendDay(item) < 0 ? '不可续借' : '续借');
            Button.height(34);
            Button.fontSize(14);
            Button.backgroundColor(this.lendDay(item) < 0 ? '#E0E0E0' : '#3f5f90');
            Button.fontColor(this.lendDay(item) < 0 ? '#9E9E9E' : '#ffffff');
            Button.enabled(this.lendDay(item) >= 0 && this.renewingId === -1);
            Button.onClick(() => {
                this.renew(item);
            });
        }, Button);
        Button.pop();
        Row.pop();
        Column.pop();
        Row.pop();
    }
    borrowTab(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.width('100%');
            Column.layoutWeight(1);
            Column.justifyContent(FlexAlign.Start);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.loadingLoans) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.width('100%');
                        Column.padding({ top: 40 });
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        LoadingProgress.create();
                        LoadingProgress.width(32);
                        LoadingProgress.height(32);
                        LoadingProgress.color('#3f5f90');
                    }, LoadingProgress);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('正在获取借阅信息');
                        Text.fontSize(13);
                        Text.fontColor('#667085');
                        Text.margin({ top: 10 });
                    }, Text);
                    Text.pop();
                    Column.pop();
                });
            }
            else if (this.loanError.length > 0) {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.width('100%');
                        Column.padding({ top: 40 });
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(this.loanError);
                        Text.fontSize(14);
                        Text.fontColor('#667085');
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Button.createWithLabel('重新加载');
                        Button.fontSize(14);
                        Button.height(38);
                        Button.backgroundColor('#3f5f90');
                        Button.fontColor('#ffffff');
                        Button.margin({ top: 14 });
                        Button.onClick(() => {
                            this.loadLoans();
                        });
                    }, Button);
                    Button.pop();
                    Column.pop();
                });
            }
            else if (this.loans.length === 0) {
                this.ifElseBranchUpdateFunction(2, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.width('100%');
                        Column.padding({ top: 40 });
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('目前没有查询到在借图书\n\n不借书就要变成上面的小呆瓜咯');
                        Text.fontSize(14);
                        Text.fontColor('#667085');
                        Text.textAlign(TextAlign.Center);
                        Text.lineHeight(22);
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Button.createWithLabel('刷新');
                        Button.fontSize(14);
                        Button.height(38);
                        Button.backgroundColor('#3f5f90');
                        Button.fontColor('#ffffff');
                        Button.margin({ top: 16 });
                        Button.onClick(() => {
                            this.loadLoans();
                        });
                    }, Button);
                    Button.pop();
                    Column.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(3, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.width('100%');
                        Column.layoutWeight(1);
                    }, Column);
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
                                    ListItem.margin({ left: 8, right: 8, top: 6 });
                                };
                                const deepRenderFunction = (elmtId, isInitialRender) => {
                                    itemCreation(elmtId, isInitialRender);
                                    this.borrowCard.bind(this)(item);
                                    ListItem.pop();
                                };
                                this.observeComponentCreation2(itemCreation2, ListItem);
                                ListItem.pop();
                            }
                        };
                        this.forEachUpdateFunction(elmtId, this.loans, forEachItemGenFunction, (item: LoanItem) => item.loanId.toString(), false, false);
                    }, ForEach);
                    ForEach.pop();
                    List.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create();
                        Row.width('100%');
                        Row.height(44);
                        Row.justifyContent(FlexAlign.Center);
                        Row.backgroundColor('#ffffff');
                        Row.shadow({ radius: 4, color: '#0A000000', offsetY: -1 });
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('在借 ' + this.loans.length.toString() + ' 本，其中已过期 ' + this.overdueCount().toString() + ' 本');
                        Text.fontSize(14);
                        Text.fontColor('#182431');
                    }, Text);
                    Text.pop();
                    Row.pop();
                    Column.pop();
                });
            }
        }, If);
        If.pop();
        Column.pop();
    }
    // ==================== 查询藏书 ====================
    private async doSearch(): Promise<void> {
        const kw: string = this.keyword.trim();
        if (kw.length === 0) {
            ToastUtil.show('请输入搜索关键词');
            return;
        }
        this.searching = true;
        this.hasSearched = true;
        this.searchError = '';
        try {
            const body: string = '{'
                + '"docCode":[null],'
                + '"litCode":[],'
                + '"searchFieldContent":' + JSON.stringify(kw) + ','
                + '"searchField":"' + this.searchField + '",'
                + '"matchMode":"2",'
                + '"resourceType":[],'
                + '"subject":[],'
                + '"discode1":[],'
                + '"publisher":[],'
                + '"libCode":[],'
                + '"locationId":[],'
                + '"eCollectionIds":[],'
                + '"neweCollectionIds":[],'
                + '"curLocationId":[],'
                + '"campusId":[],'
                + '"kindNo":[],'
                + '"collectionName":[],'
                + '"author":[],'
                + '"langCode":[],'
                + '"countryCode":[],'
                + '"publishBegin":null,'
                + '"publishEnd":null,'
                + '"coreInclude":[],'
                + '"ddType":[],'
                + '"verifyStatus":[],'
                + '"group":[],'
                + '"sortField":"relevance",'
                + '"sortClause":"asc",'
                + '"page":1,'
                + '"rows":30,'
                + '"onlyOnShelf":null,'
                + '"searchItems":null,'
                + '"newCoreInclude":[],'
                + '"customSub":[],'
                + '"customSub0":[],'
                + '"indexSearch":1'
                + '}';
            const resp: HttpResponse = await HttpUtil.getInstance().postRaw(LIB_BASE + '/find/unify/search', body, 'application/json', {
                'Referer': LIB_BASE + '/',
                'groupCode': LIB_GROUP_CODE,
                'x-lang': 'CHI',
                'content-language': 'zh_CN',
                'mappingPath': ''
            });
            if (resp.statusCode !== 200) {
                throw new Error('HTTP ' + resp.statusCode);
            }
            const raw: Record<string, Object> = JSON.parse(resp.body) as Record<string, Object>;
            const data: Record<string, Object> = (raw['data'] as Record<string, Object>) || {};
            const rawList: Record<string, Object>[] = (data['searchResult'] as Record<string, Object>[]) || [];
            const list: SearchBookItem[] = [];
            for (const r of rawList) {
                const row: Record<string, Object> = r as Record<string, Object>;
                const item: SearchBookItem = new SearchBookItem();
                item.title = String(row['title'] ?? '');
                item.author = String(row['author'] ?? '');
                item.publisher = String(row['publisher'] ?? '');
                item.publishYear = String(row['publishYear'] ?? '');
                item.isbn = String(row['isbn'] ?? '');
                item.docNumber = String(row['recordId'] ?? '');
                item.imageUrl = String(row['imageUrl'] ?? '');
                item.physicalCount = Number(row['physicalCount'] ?? row['groupPhysicalCount'] ?? 0);
                item.onShelfCount = Number(row['onShelfCountI'] ?? 0);
                item.canBorrow = Number(row['canBrrowCountI'] ?? 0);
                const callNoRaw: Object = row['callNo'];
                if (typeof callNoRaw === 'string') {
                    item.callNo = String(callNoRaw);
                }
                else if (Array.isArray(callNoRaw)) {
                    item.callNo = (callNoRaw as Object[]).map((c: Object) => String(c)).join(', ');
                }
                if (item.title.length > 0) {
                    list.push(item);
                }
            }
            this.books = list;
        }
        catch (e) {
            this.searchError = '搜索失败，请检查网络后重试';
            this.books = [];
        }
        this.searching = false;
    }
    bookCard(item: SearchBookItem, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.alignItems(HorizontalAlign.Start);
            Column.width('100%');
            Column.padding(12);
            Column.backgroundColor('#ffffff');
            Column.borderRadius(12);
            Column.onClick(() => {
                this.detailBook = item;
                this.showBookDetail = true;
            });
        }, Column);
        this.coverImage.bind(this)(item.imageUrl, 120, 170);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(item.title);
            Text.fontSize(18);
            Text.fontWeight(FontWeight.Medium);
            Text.maxLines(2);
            Text.textOverflow({ overflow: TextOverflow.Ellipsis });
            Text.width('100%');
            Text.margin({ top: 8 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.width('100%');
            Row.margin({ top: 6 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('作者 ');
            Text.fontSize(14);
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor('#BFBFBF');
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(item.author.length > 0 ? item.author : '未提供相关信息');
            Text.fontSize(14);
            Text.fontWeight(FontWeight.Medium);
            Text.layoutWeight(1);
            Text.maxLines(1);
            Text.textOverflow({ overflow: TextOverflow.Ellipsis });
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.width('100%');
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('出版社 ');
            Text.fontSize(14);
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor('#BFBFBF');
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(item.publisher.length > 0 ? item.publisher : '未提供相关信息');
            Text.fontSize(14);
            Text.fontWeight(FontWeight.Medium);
            Text.layoutWeight(1);
            Text.maxLines(1);
            Text.textOverflow({ overflow: TextOverflow.Ellipsis });
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.width('100%');
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('索书号 ');
            Text.fontSize(14);
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor('#BFBFBF');
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(item.callNo.length > 0 ? item.callNo : '未提供相关信息');
            Text.fontSize(14);
            Text.fontWeight(FontWeight.Medium);
            Text.layoutWeight(1);
            Text.maxLines(1);
            Text.textOverflow({ overflow: TextOverflow.Ellipsis });
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.width('100%');
            Row.margin({ top: 10 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.layoutWeight(1);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(item.canBorrow.toString());
            Text.fontSize(24);
            Text.fontWeight(FontWeight.Medium);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('可借');
            Text.fontSize(12);
            Text.fontColor('#BFBFBF');
        }, Text);
        Text.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.layoutWeight(1);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(item.physicalCount.toString());
            Text.fontSize(24);
            Text.fontWeight(FontWeight.Medium);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('馆藏');
            Text.fontSize(12);
            Text.fontColor('#BFBFBF');
        }, Text);
        Text.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.layoutWeight(1);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(item.onShelfCount.toString());
            Text.fontSize(24);
            Text.fontWeight(FontWeight.Medium);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('在架');
            Text.fontSize(12);
            Text.fontColor('#BFBFBF');
        }, Text);
        Text.pop();
        Column.pop();
        Row.pop();
        Column.pop();
    }
    fieldDialog(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.width('80%');
            Column.padding(20);
            Column.backgroundColor('#ffffff');
            Column.borderRadius(16);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('搜索字段');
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
                const f = _item;
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Row.create();
                    Row.width('100%');
                    Row.height(46);
                    Row.padding({ left: 16, right: 16 });
                    Row.onClick(() => {
                        this.searchField = f[0];
                        this.fieldLabel = f[1];
                        this.showFieldDialog = false;
                    });
                }, Row);
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Text.create(f[1]);
                    Text.fontSize(15);
                    Text.fontColor('#182431');
                }, Text);
                Text.pop();
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Blank.create();
                }, Blank);
                Blank.pop();
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    If.create();
                    if (f[0] === this.searchField) {
                        this.ifElseBranchUpdateFunction(0, () => {
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Text.create('✓');
                                Text.fontColor('#3f5f90');
                                Text.fontSize(15);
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
            };
            this.forEachUpdateFunction(elmtId, this.searchFields, forEachItemGenFunction, (f: string[]) => f[0], false, false);
        }, ForEach);
        ForEach.pop();
        Column.pop();
        Column.pop();
    }
    bookDetailDialog(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.width('85%');
            Column.padding(18);
            Column.backgroundColor('#ffffff');
            Column.borderRadius(16);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.width('100%');
            Row.margin({ bottom: 12 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('书籍详细信息');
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
                this.showBookDetail = false;
            });
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.detailBook !== null) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.detailRow.bind(this)('书名', this.detailSafe().title);
                    this.detailRow.bind(this)('作者', this.detailSafe().author);
                    this.detailRow.bind(this)('出版社', this.detailSafe().publisher);
                    this.detailRow.bind(this)('ISBN', this.detailSafe().isbn);
                    this.detailRow.bind(this)('出版年', this.detailSafe().publishYear);
                    this.detailRow.bind(this)('索书号', this.detailSafe().callNo);
                    this.detailRow.bind(this)('编排号码', this.detailSafe().docNumber);
                    this.detailRow.bind(this)('可借/馆藏/在架', this.detailSafe().canBorrow.toString() + ' / ' +
                        this.detailSafe().physicalCount.toString() + ' / ' +
                        this.detailSafe().onShelfCount.toString());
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
    detailRow(label: string, value: string, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.width('100%');
            Row.padding({ top: 5, bottom: 5 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(label);
            Text.fontSize(13);
            Text.fontColor('#99A2AF');
            Text.width(90);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(value.length > 0 ? value : '未提供相关信息');
            Text.fontSize(14);
            Text.fontColor('#182431');
            Text.layoutWeight(1);
        }, Text);
        Text.pop();
        Row.pop();
    }
    searchTab(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.width('100%');
            Column.layoutWeight(1);
            Column.padding({ left: 12, right: 12, top: 10 });
            Column.justifyContent(FlexAlign.Start);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 搜索行
            Row.create();
            // 搜索行
            Row.width('100%');
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            TextInput.create({ placeholder: '在此搜索', text: this.keyword });
            TextInput.height(40);
            TextInput.fontSize(14);
            TextInput.backgroundColor('#ffffff');
            TextInput.borderRadius(20);
            TextInput.padding({ left: 14, right: 14 });
            TextInput.border({ width: 1, color: '#E3E6EB' });
            TextInput.layoutWeight(1);
            TextInput.onChange((value: string) => {
                this.keyword = value;
            });
            TextInput.onSubmit(() => {
                this.doSearch();
            });
        }, TextInput);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel('搜索');
            Button.height(40);
            Button.fontSize(14);
            Button.backgroundColor('#3f5f90');
            Button.fontColor('#ffffff');
            Button.margin({ left: 8 });
            Button.enabled(!this.searching);
            Button.onClick(() => {
                this.doSearch();
            });
        }, Button);
        Button.pop();
        // 搜索行
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.width('100%');
            Row.margin({ top: 8 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('字段: ' + this.fieldLabel);
            Text.fontSize(13);
            Text.fontColor('#3f5f90');
            Text.padding({ left: 10, right: 10, top: 5, bottom: 5 });
            Text.backgroundColor('#f7f7ff');
            Text.borderRadius(12);
            Text.onClick(() => {
                this.showFieldDialog = true;
            });
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.searching) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.width('100%');
                        Column.layoutWeight(1);
                        Column.justifyContent(FlexAlign.Center);
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        LoadingProgress.create();
                        LoadingProgress.width(32);
                        LoadingProgress.height(32);
                        LoadingProgress.color('#3f5f90');
                    }, LoadingProgress);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('正在搜索...');
                        Text.fontSize(13);
                        Text.fontColor('#667085');
                        Text.margin({ top: 10 });
                    }, Text);
                    Text.pop();
                    Column.pop();
                });
            }
            else if (!this.hasSearched) {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.width('100%');
                        Column.layoutWeight(1);
                        Column.justifyContent(FlexAlign.Center);
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Image.create({ "id": 16777378, "type": 20000, params: [], "bundleName": "com.lqsy.xdyou", "moduleName": "entry" });
                        Image.width(72);
                        Image.height(72);
                        Image.opacity(0.3);
                    }, Image);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('输入关键词开始搜索藏书');
                        Text.fontSize(14);
                        Text.fontColor('#99A2AF');
                        Text.margin({ top: 16 });
                    }, Text);
                    Text.pop();
                    Column.pop();
                });
            }
            else if (this.searchError.length > 0 && this.books.length === 0) {
                this.ifElseBranchUpdateFunction(2, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.width('100%');
                        Column.layoutWeight(1);
                        Column.justifyContent(FlexAlign.Center);
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Image.create({ "id": 16777378, "type": 20000, params: [], "bundleName": "com.lqsy.xdyou", "moduleName": "entry" });
                        Image.width(72);
                        Image.height(72);
                        Image.opacity(0.3);
                    }, Image);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('没有结果，请修改搜索参数或者开始你的搜索');
                        Text.fontSize(14);
                        Text.fontColor('#667085');
                        Text.textAlign(TextAlign.Center);
                        Text.margin({ top: 16 });
                        Text.padding({ left: 20, right: 20 });
                    }, Text);
                    Text.pop();
                    Column.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(3, () => {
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
                                    ListItem.margin({ left: 8, right: 8, top: 8 });
                                };
                                const deepRenderFunction = (elmtId, isInitialRender) => {
                                    itemCreation(elmtId, isInitialRender);
                                    this.bookCard.bind(this)(item);
                                    ListItem.pop();
                                };
                                this.observeComponentCreation2(itemCreation2, ListItem);
                                ListItem.pop();
                            }
                        };
                        this.forEachUpdateFunction(elmtId, this.books, forEachItemGenFunction, (item: SearchBookItem) => item.docNumber + item.title, false, false);
                    }, ForEach);
                    ForEach.pop();
                    List.pop();
                });
            }
        }, If);
        If.pop();
        Column.pop();
    }
    tabBarBuilder(title: string, index: number, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(title);
            Text.fontSize(15);
            Text.fontColor(this.currentTabIndex === index ? '#3f5f90' : '#667085');
            Text.fontWeight(this.currentTabIndex === index ? FontWeight.Bold : FontWeight.Normal);
            Text.padding({ left: 20, right: 20, top: 10, bottom: 10 });
        }, Text);
        Text.pop();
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
            Text.create('图书馆信息');
            Text.fontSize(17);
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor('#182431');
            Text.margin({ left: 12 });
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Tabs.create({ barPosition: BarPosition.Start, index: this.currentTabIndex });
            Tabs.width('100%');
            Tabs.layoutWeight(1);
            Tabs.barMode(BarMode.Fixed);
            Tabs.onChange((index: number) => {
                this.currentTabIndex = index;
            });
        }, Tabs);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            TabContent.create(() => {
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Column.create();
                    Column.width('100%');
                    Column.height('100%');
                }, Column);
                this.borrowTab.bind(this)();
                Column.pop();
            });
            TabContent.tabBar({ builder: () => {
                    this.tabBarBuilder.call(this, '借书状态', 0);
                } });
        }, TabContent);
        TabContent.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            TabContent.create(() => {
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Column.create();
                    Column.width('100%');
                    Column.height('100%');
                }, Column);
                this.searchTab.bind(this)();
                Column.pop();
            });
            TabContent.tabBar({ builder: () => {
                    this.tabBarBuilder.call(this, '查询藏书', 1);
                } });
        }, TabContent);
        TabContent.pop();
        Tabs.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.showFieldDialog) {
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
                            this.showFieldDialog = false;
                        });
                    }, Column);
                    Column.pop();
                    this.fieldDialog.bind(this)();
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
            if (this.showBookDetail) {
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
                            this.showBookDetail = false;
                        });
                    }, Column);
                    Column.pop();
                    this.bookDetailDialog.bind(this)();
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
        return "Library";
    }
}
registerNamedRoute(() => new Library(undefined, {}), "", { bundleName: "com.lqsy.xdyou", moduleName: "entry", pagePath: "pages/Library", pageFullPath: "entry/src/main/ets/pages/Library", integratedHsp: "false", moduleType: "followWithHap" });
