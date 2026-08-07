import { router } from '@kit.ArkUI';
import { CasLoginService, LibraryAuthResult } from '../services/CasLoginService';
import { LibspSessionService, LibspSession } from '../services/LibspSessionService';
import { HttpUtil, HttpResponse } from '../common/network/HttpUtil';
import { ToastUtil } from '../common/utils/ToastUtil';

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

/**
 * 图书馆信息（对标 Flutter LibraryWindow）：
 * Tab1 借书状态：在借列表（封面 + 书名 + 借期/应还 + 剩余天数 + 续借）
 * Tab2 查询藏书：检索 + 结果卡（封面 + 书名 + 作者/出版社/索书号 + 可借/馆藏/在架）
 */
@Entry
@Component
struct Library {
  @State currentTabIndex: number = 0;

  // 借书状态
  @State loans: LoanItem[] = [];
  @State loadingLoans: boolean = true;
  @State loanError: string = '';
  @State renewingId: number = -1;

  // 查询藏书
  @State keyword: string = '';
  @State searchField: string = 'keyWord';
  @State fieldLabel: string = '任意词';
  @State books: SearchBookItem[] = [];
  @State searching: boolean = false;
  @State hasSearched: boolean = false;
  @State searchError: string = '';
  @State showFieldDialog: boolean = false;
  @State showBookDetail: boolean = false;
  @State detailBook: SearchBookItem | null = null;

  private readonly searchFields: string[][] = [
    ['keyWord', '任意词'],
    ['title', '标题'],
    ['author', '责任者'],
    ['isbn', 'ISBN'],
    ['barcode', '条码号'],
    ['callNo', '索书号']
  ];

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
    } catch (e) {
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
    } catch (e) {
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
          } else {
            ToastUtil.show('续借失败：' + String(raw['msg'] ?? '未知原因'));
          }
        } else {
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

  @Builder
  coverImage(url: string, width: number, height: number) {
    Stack({ alignContent: Alignment.Center }) {
      Column() {
        Text('📖')
          .fontSize(28)
      }
      .width(width)
      .height(height)
      .backgroundColor('#E8ECF2')
      .borderRadius(14)
      .justifyContent(FlexAlign.Center)
      if (url.length > 0) {
        Image(url)
          .width(width)
          .height(height)
          .objectFit(ImageFit.Contain)
          .borderRadius(14)
          .onError(() => {
            // 加载失败时保留占位
          })
      }
    }
    .width(width)
    .height(height)
  }

  @Builder
  borrowCard(item: LoanItem) {
    Row() {
      this.coverImage(item.imageUrl, 88, 125)
      Blank()
        .width(12)
      Column() {
        Text(item.title)
          .fontSize(18)
          .fontWeight(FontWeight.Medium)
          .maxLines(2)
          .textOverflow({ overflow: TextOverflow.Ellipsis })
          .width('100%')
          .margin({ top: 6 })
        Row() {
          Column() {
            Text(this.fmtYear(item.loanDate))
              .fontSize(10)
              .fontWeight(FontWeight.Medium)
              .fontColor('#607D8B')
            Text(this.fmtDate(item.loanDate) + ' 借阅')
              .fontSize(16)
              .fontWeight(FontWeight.Medium)
          }
          .alignItems(HorizontalAlign.Start)
          .layoutWeight(1)
          Column() {
            Text(this.fmtYear(item.normReturnDate))
              .fontSize(10)
              .fontWeight(FontWeight.Medium)
              .fontColor('#607D8B')
            Text(this.fmtDate(item.normReturnDate) + ' 到期')
              .fontSize(16)
              .fontWeight(FontWeight.Medium)
          }
          .alignItems(HorizontalAlign.End)
        }
        .width('100%')
        .margin({ top: 10 })

        Row() {
          Row() {
            Text(Math.abs(this.lendDay(item)).toString())
              .fontSize(24)
              .fontWeight(FontWeight.Medium)
              .fontColor(this.lendDay(item) < 0 ? '#e15759' : (this.lendDay(item) < 3 ? '#f28e2b' : '#182431'))
            Text(this.lendDay(item) < 0 ? ' 天前到期' : ' 天后')
              .fontSize(12)
              .fontWeight(FontWeight.Medium)
              .fontColor('#607D8B')
          }
          .layoutWeight(1)
          Button(this.lendDay(item) < 0 ? '不可续借' : '续借')
            .height(34)
            .fontSize(14)
            .backgroundColor(this.lendDay(item) < 0 ? '#E0E0E0' : '#3f5f90')
            .fontColor(this.lendDay(item) < 0 ? '#9E9E9E' : '#ffffff')
            .enabled(this.lendDay(item) >= 0 && this.renewingId === -1)
            .onClick(() => {
              this.renew(item);
            })
        }
        .width('100%')
        .alignItems(VerticalAlign.Bottom)
        .margin({ top: 10 })
      }
      .alignItems(HorizontalAlign.Start)
      .layoutWeight(1)
    }
    .width('100%')
    .padding({ left: 12, right: 12, top: 8, bottom: 8 })
    .backgroundColor('#ffffff')
    .borderRadius(12)
    .clip(true)
  }

  @Builder
  borrowTab() {
    Column() {
      if (this.loadingLoans) {
        Column() {
          LoadingProgress()
            .width(32)
            .height(32)
            .color('#3f5f90')
          Text('正在获取借阅信息')
            .fontSize(13)
            .fontColor('#667085')
            .margin({ top: 10 })
        }
        .width('100%')
        .padding({ top: 40 })
      } else if (this.loanError.length > 0) {
        Column() {
          Text(this.loanError)
            .fontSize(14)
            .fontColor('#667085')
          Button('重新加载')
            .fontSize(14)
            .height(38)
            .backgroundColor('#3f5f90')
            .fontColor('#ffffff')
            .margin({ top: 14 })
            .onClick(() => {
              this.loadLoans();
            })
        }
        .width('100%')
        .padding({ top: 40 })
      } else if (this.loans.length === 0) {
        Column() {
          Text('目前没有查询到在借图书\n\n不借书就要变成上面的小呆瓜咯')
            .fontSize(14)
            .fontColor('#667085')
            .textAlign(TextAlign.Center)
            .lineHeight(22)
          Button('刷新')
            .fontSize(14)
            .height(38)
            .backgroundColor('#3f5f90')
            .fontColor('#ffffff')
            .margin({ top: 16 })
            .onClick(() => {
              this.loadLoans();
            })
        }
        .width('100%')
        .padding({ top: 40 })
      } else {
        Column() {
          List() {
            ForEach(this.loans, (item: LoanItem) => {
              ListItem() {
                this.borrowCard(item)
              }
              .margin({ left: 8, right: 8, top: 6 })
            }, (item: LoanItem) => item.loanId.toString())
          }
          .width('100%')
          .layoutWeight(1)
          .scrollBar(BarState.Off)

          Row() {
            Text('在借 ' + this.loans.length.toString() + ' 本，其中已过期 ' + this.overdueCount().toString() + ' 本')
              .fontSize(14)
              .fontColor('#182431')
          }
          .width('100%')
          .height(44)
          .justifyContent(FlexAlign.Center)
          .backgroundColor('#ffffff')
          .shadow({ radius: 4, color: '#0A000000', offsetY: -1 })
        }
        .width('100%')
        .layoutWeight(1)
      }
    }
    .width('100%')
    .layoutWeight(1)
    .justifyContent(FlexAlign.Start)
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
      const resp: HttpResponse = await HttpUtil.getInstance().postRaw(
        LIB_BASE + '/find/unify/search',
        body,
        'application/json',
        {
          'Referer': LIB_BASE + '/',
          'groupCode': LIB_GROUP_CODE,
          'x-lang': 'CHI',
          'content-language': 'zh_CN',
          'mappingPath': ''
        }
      );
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
        } else if (Array.isArray(callNoRaw)) {
          item.callNo = (callNoRaw as Object[]).map((c: Object) => String(c)).join(', ');
        }
        if (item.title.length > 0) {
          list.push(item);
        }
      }
      this.books = list;
    } catch (e) {
      this.searchError = '搜索失败，请检查网络后重试';
      this.books = [];
    }
    this.searching = false;
  }

  @Builder
  bookCard(item: SearchBookItem) {
    Column() {
      this.coverImage(item.imageUrl, 120, 170)
      Text(item.title)
        .fontSize(18)
        .fontWeight(FontWeight.Medium)
        .maxLines(2)
        .textOverflow({ overflow: TextOverflow.Ellipsis })
        .width('100%')
        .margin({ top: 8 })
      Row() {
        Text('作者 ')
          .fontSize(14)
          .fontWeight(FontWeight.Medium)
          .fontColor('#BFBFBF')
        Text(item.author.length > 0 ? item.author : '未提供相关信息')
          .fontSize(14)
          .fontWeight(FontWeight.Medium)
          .layoutWeight(1)
          .maxLines(1)
          .textOverflow({ overflow: TextOverflow.Ellipsis })
      }
      .width('100%')
      .margin({ top: 6 })
      Row() {
        Text('出版社 ')
          .fontSize(14)
          .fontWeight(FontWeight.Medium)
          .fontColor('#BFBFBF')
        Text(item.publisher.length > 0 ? item.publisher : '未提供相关信息')
          .fontSize(14)
          .fontWeight(FontWeight.Medium)
          .layoutWeight(1)
          .maxLines(1)
          .textOverflow({ overflow: TextOverflow.Ellipsis })
      }
      .width('100%')
      Row() {
        Text('索书号 ')
          .fontSize(14)
          .fontWeight(FontWeight.Medium)
          .fontColor('#BFBFBF')
        Text(item.callNo.length > 0 ? item.callNo : '未提供相关信息')
          .fontSize(14)
          .fontWeight(FontWeight.Medium)
          .layoutWeight(1)
          .maxLines(1)
          .textOverflow({ overflow: TextOverflow.Ellipsis })
      }
      .width('100%')
      Row() {
        Column() {
          Text(item.canBorrow.toString())
            .fontSize(24)
            .fontWeight(FontWeight.Medium)
          Text('可借')
            .fontSize(12)
            .fontColor('#BFBFBF')
        }
        .layoutWeight(1)
        Column() {
          Text(item.physicalCount.toString())
            .fontSize(24)
            .fontWeight(FontWeight.Medium)
          Text('馆藏')
            .fontSize(12)
            .fontColor('#BFBFBF')
        }
        .layoutWeight(1)
        Column() {
          Text(item.onShelfCount.toString())
            .fontSize(24)
            .fontWeight(FontWeight.Medium)
          Text('在架')
            .fontSize(12)
            .fontColor('#BFBFBF')
        }
        .layoutWeight(1)
      }
      .width('100%')
      .margin({ top: 10 })
    }
    .alignItems(HorizontalAlign.Start)
    .width('100%')
    .padding(12)
    .backgroundColor('#ffffff')
    .borderRadius(12)
    .onClick(() => {
      this.detailBook = item;
      this.showBookDetail = true;
    })
  }

  @Builder
  fieldDialog() {
    Column() {
      Text('搜索字段')
        .fontSize(16)
        .fontWeight(FontWeight.Bold)
        .fontColor('#182431')
      Column() {
        ForEach(this.searchFields, (f: string[]) => {
          Row() {
            Text(f[1])
              .fontSize(15)
              .fontColor('#182431')
            Blank()
            if (f[0] === this.searchField) {
              Text('✓').fontColor('#3f5f90').fontSize(15)
            }
          }
          .width('100%')
          .height(46)
          .padding({ left: 16, right: 16 })
          .onClick(() => {
            this.searchField = f[0];
            this.fieldLabel = f[1];
            this.showFieldDialog = false;
          })
        }, (f: string[]) => f[0])
      }
      .margin({ top: 12 })
      .backgroundColor('#f7f7ff')
      .borderRadius(10)
    }
    .width('80%')
    .padding(20)
    .backgroundColor('#ffffff')
    .borderRadius(16)
  }

  @Builder
  bookDetailDialog() {
    Column() {
      Row() {
        Text('书籍详细信息')
          .fontSize(16)
          .fontWeight(FontWeight.Bold)
          .fontColor('#182431')
        Blank()
        Text('✕')
          .fontSize(18)
          .fontColor('#999999')
          .onClick(() => {
            this.showBookDetail = false;
          })
      }
      .width('100%')
      .margin({ bottom: 12 })
      if (this.detailBook !== null) {
        this.detailRow('书名', this.detailSafe().title)
        this.detailRow('作者', this.detailSafe().author)
        this.detailRow('出版社', this.detailSafe().publisher)
        this.detailRow('ISBN', this.detailSafe().isbn)
        this.detailRow('出版年', this.detailSafe().publishYear)
        this.detailRow('索书号', this.detailSafe().callNo)
        this.detailRow('编排号码', this.detailSafe().docNumber)
        this.detailRow('可借/馆藏/在架',
          this.detailSafe().canBorrow.toString() + ' / ' +
          this.detailSafe().physicalCount.toString() + ' / ' +
          this.detailSafe().onShelfCount.toString())
      }
    }
    .width('85%')
    .padding(18)
    .backgroundColor('#ffffff')
    .borderRadius(16)
  }

  @Builder
  detailRow(label: string, value: string) {
    Row() {
      Text(label)
        .fontSize(13)
        .fontColor('#99A2AF')
        .width(90)
      Text(value.length > 0 ? value : '未提供相关信息')
        .fontSize(14)
        .fontColor('#182431')
        .layoutWeight(1)
    }
    .width('100%')
    .padding({ top: 5, bottom: 5 })
  }

  @Builder
  searchTab() {
    Column() {
      // 搜索行
      Row() {
        TextInput({ placeholder: '在此搜索', text: this.keyword })
          .height(40)
          .fontSize(14)
          .backgroundColor('#ffffff')
          .borderRadius(20)
          .padding({ left: 14, right: 14 })
          .border({ width: 1, color: '#E3E6EB' })
          .layoutWeight(1)
          .onChange((value: string) => {
            this.keyword = value;
          })
          .onSubmit(() => {
            this.doSearch();
          })
        Button('搜索')
          .height(40)
          .fontSize(14)
          .backgroundColor('#3f5f90')
          .fontColor('#ffffff')
          .margin({ left: 8 })
          .enabled(!this.searching)
          .onClick(() => {
            this.doSearch();
          })
      }
      .width('100%')

      Row() {
        Text('字段: ' + this.fieldLabel)
          .fontSize(13)
          .fontColor('#3f5f90')
          .padding({ left: 10, right: 10, top: 5, bottom: 5 })
          .backgroundColor('#f7f7ff')
          .borderRadius(12)
          .onClick(() => {
            this.showFieldDialog = true;
          })
      }
      .width('100%')
      .margin({ top: 8 })

      if (this.searching) {
        Column() {
          LoadingProgress()
            .width(32)
            .height(32)
            .color('#3f5f90')
          Text('正在搜索...')
            .fontSize(13)
            .fontColor('#667085')
            .margin({ top: 10 })
        }
        .width('100%')
        .layoutWeight(1)
        .justifyContent(FlexAlign.Center)
      } else if (!this.hasSearched) {
        Column() {
          Image($r('app.media.search'))
            .width(72)
            .height(72)
            .opacity(0.3)
          Text('输入关键词开始搜索藏书')
            .fontSize(14)
            .fontColor('#99A2AF')
            .margin({ top: 16 })
        }
        .width('100%')
        .layoutWeight(1)
        .justifyContent(FlexAlign.Center)
      } else if (this.searchError.length > 0 && this.books.length === 0) {
        Column() {
          Image($r('app.media.search'))
            .width(72)
            .height(72)
            .opacity(0.3)
          Text('没有结果，请修改搜索参数或者开始你的搜索')
            .fontSize(14)
            .fontColor('#667085')
            .textAlign(TextAlign.Center)
            .margin({ top: 16 })
            .padding({ left: 20, right: 20 })
        }
        .width('100%')
        .layoutWeight(1)
        .justifyContent(FlexAlign.Center)
      } else {
        List() {
          ForEach(this.books, (item: SearchBookItem) => {
            ListItem() {
              this.bookCard(item)
            }
            .margin({ left: 8, right: 8, top: 8 })
          }, (item: SearchBookItem) => item.docNumber + item.title)
        }
        .width('100%')
        .layoutWeight(1)
        .scrollBar(BarState.Off)
      }
    }
    .width('100%')
    .layoutWeight(1)
    .padding({ left: 12, right: 12, top: 10 })
    .justifyContent(FlexAlign.Start)
  }

  @Builder
  tabBarBuilder(title: string, index: number) {
    Text(title)
      .fontSize(15)
      .fontColor(this.currentTabIndex === index ? '#3f5f90' : '#667085')
      .fontWeight(this.currentTabIndex === index ? FontWeight.Bold : FontWeight.Normal)
      .padding({ left: 20, right: 20, top: 10, bottom: 10 })
  }

  build() {
    Stack() {
      Column() {
        Row() {
          Image($r('app.media.back'))
            .width(22)
            .height(22)
            .objectFit(ImageFit.Contain)
            .onClick(() => {
              router.back();
            })
          Text('图书馆信息')
            .fontSize(17)
            .fontWeight(FontWeight.Medium)
            .fontColor('#182431')
            .margin({ left: 12 })
        }
        .width('100%')
        .height(48)
        .padding({ left: 14, right: 14 })
        .backgroundColor('#ffffff')

        Tabs({ barPosition: BarPosition.Start, index: this.currentTabIndex }) {
          TabContent() {
            Column() {
              this.borrowTab()
            }
            .width('100%')
            .height('100%')
          }
          .tabBar(this.tabBarBuilder('借书状态', 0))

          TabContent() {
            Column() {
              this.searchTab()
            }
            .width('100%')
            .height('100%')
          }
          .tabBar(this.tabBarBuilder('查询藏书', 1))
        }
        .width('100%')
        .layoutWeight(1)
        .barMode(BarMode.Fixed)
        .onChange((index: number) => {
          this.currentTabIndex = index;
        })
      }
      .width('100%')
      .height('100%')
      .backgroundColor('#fefefe')

      if (this.showFieldDialog) {
        Stack({ alignContent: Alignment.Center }) {
          Column()
            .width('100%')
            .height('100%')
            .backgroundColor(0x66000000)
            .onClick(() => {
              this.showFieldDialog = false;
            })
          this.fieldDialog()
        }
        .width('100%')
        .height('100%')
      }
      if (this.showBookDetail) {
        Stack({ alignContent: Alignment.Center }) {
          Column()
            .width('100%')
            .height('100%')
            .backgroundColor(0x66000000)
            .onClick(() => {
              this.showBookDetail = false;
            })
          this.bookDetailDialog()
        }
        .width('100%')
        .height('100%')
      }
    }
    .width('100%')
    .height('100%')
  }
}
