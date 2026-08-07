import { HttpUtil } from "@normalized:N&&&entry/src/main/ets/common/network/HttpUtil&";
import type { HttpResponse } from "@normalized:N&&&entry/src/main/ets/common/network/HttpUtil&";
import { CacheService } from "@normalized:N&&&entry/src/main/ets/services/CacheService&";
import { PreferenceUtil } from "@normalized:N&&&entry/src/main/ets/common/database/PreferenceUtil&";
import { CasLoginService } from "@normalized:N&&&entry/src/main/ets/services/CasLoginService&";
import { ClassService } from "@normalized:N&&&entry/src/main/ets/services/ClassService&";
import { ExamService } from "@normalized:N&&&entry/src/main/ets/services/ExamService&";
import { ExperimentService } from "@normalized:N&&&entry/src/main/ets/services/ExperimentService&";
import { ClassItemModel, ExamItemModel, ScoreItemModel, ComposeDetail, EHALL_APP_CLASS_TABLE, EHALL_APP_EXAM, EHALL_APP_SCORE, ExperimentType, ExperimentData, TimeRange, SYSJ_SECTION_TIMES } from "@normalized:N&&&entry/src/main/ets/services/Models&";
import type { ClassTableRow, ExamRow, ScoreRow, SemesterCalendar } from "@normalized:N&&&entry/src/main/ets/services/Models&";
import formProvider from "@ohos:app.form.formProvider";
import fileIo from "@ohos:file.fs";
import util from "@ohos:util";
import hilog from "@ohos:hilog";
import { readClassCache, readSemesterInfo, buildFormData, createFormBinding } from "@normalized:N&&&entry/src/main/ets/widgets/ClassFormData&";
import type { FormDataClass } from "@normalized:N&&&entry/src/main/ets/widgets/ClassFormData&";
import { findAppIdByPath as _findAppByPath, sharedAppPost, AppPostContext } from "@normalized:N&&&entry/src/main/ets/services/EhallConstants&";
// 重导出共享模型，保持向后兼容（各页面仍可从 EhallService 导入）
export { ClassItemModel, ExamItemModel, ScoreItemModel, ComposeDetail, EHALL_APP_CLASS_TABLE, EHALL_APP_EXAM, EHALL_APP_SCORE, ExperimentType, ExperimentData, TimeRange, SYSJ_SECTION_TIMES };
export type { ClassTableRow, ExamRow, ScoreRow };
const TAG = 'EhallService';
interface ZcXqjData {
    ZC: object;
    XQJ: object;
}
// ehall 请求头
const EHALL_HEADERS: Record<string, string> = {
    'Referer': 'http://ehall.xidian.edu.cn/new/index_xd.html',
    'Host': 'ehall.xidian.edu.cn',
    'Accept': 'application/json, text/javascript, */*; q=0.01',
    'Accept-Language': 'zh-CN,zh;q=0.9',
    'Accept-Encoding': 'gzip, deflate, br',
    'Connection': 'keep-alive',
    'X-Requested-With': 'XMLHttpRequest',
};
const APP_PATH_MAP: Map<string, string> = new Map([
    ['4770397878132218', '/jwapp/sys/wdkb'],
    ['4768687067472349', '/jwapp/sys/studentWdksapApp'],
    ['4768574631264620', '/jwapp/sys/cjcx'],
    ['4768402106681759', '/jwapp/sys/kxjas'],
]);
export class SemesterUtil {
    // 按学期隔离的校历缓存键（避免切换学期后读到上一学期的开学日/周数）
    static startDateKey(semCode: string): string {
        return 'semester_start_date_' + semCode.replace(/-/g, '_');
    }
    static weekCountKey(semCode: string): string {
        return 'semester_week_count_' + semCode.replace(/-/g, '_');
    }
    static rememberCalendar(semCode: string, startDate: string, weekCount: number): void {
        if (startDate.length >= 10) {
            PreferenceUtil.putString(SemesterUtil.startDateKey(semCode), startDate);
            // 通用键保持兼容（旧逻辑读取处）
            PreferenceUtil.putString('semester_start_date', startDate);
        }
        if (weekCount > 0) {
            PreferenceUtil.putNumber(SemesterUtil.weekCountKey(semCode), weekCount);
            PreferenceUtil.putNumber('semester_week_count', weekCount);
        }
    }
    /**
     * 确保当前学期的校历（开学日 + 总周数）已写入本地。
     * 若专用键已存在则直接返回；否则从学校系统拉取并缓存。
     */
    static async ensureCalendar(semCode: string): Promise<void> {
        if (PreferenceUtil.getString(SemesterUtil.startDateKey(semCode), '').length >= 10) {
            return;
        }
        try {
            const cal: SemesterCalendar | null = await ClassService.getInstance().getSemesterCalendar(semCode);
            if (cal !== null) {
                SemesterUtil.rememberCalendar(semCode, cal.startDate, cal.weekCount);
            }
        }
        catch (e) {
        }
    }
    // 学期代码转可比较的整数（与 Flutter parseSemesterCodeToInt 对齐）：
    // 2025-2026-1 → 20251，2025-2026-2 → 20252，便于取“较新”学期
    static semesterOrder(semCode: string): number {
        const parts: string[] = semCode.split('-');
        if (parts.length < 3) {
            return 0;
        }
        const y1: number = parseInt(parts[0]);
        const t: number = parseInt(parts[2]);
        if (isNaN(y1) || isNaN(t)) {
            return 0;
        }
        return y1 * 10 + t;
    }
    // 两个学期取较新者（学校系统返回的当前学期优先）
    static latestSemester(a: string, b: string): string {
        return SemesterUtil.semesterOrder(a) >= SemesterUtil.semesterOrder(b) ? a : b;
    }
    static getSemesterStartDate(semCodeOrYear: string, termPart?: string): Date {
        // 1) 校历兜底（西电标准开学日，已核对：春季 3/2、秋季 9/1，对齐到所在周周一）。
        //    这是经过用户确认的可靠基准，作为“唯一真相来源”的退路。
        let y: number, t: number;
        let fullSemCode: string = semCodeOrYear;
        if (termPart === undefined) {
            const p = semCodeOrYear.split('-');
            t = parseInt(p[2]);
            // 秋季(1)用第一个年，春季(2)用第二个年
            y = t === 1 ? parseInt(p[0]) : parseInt(p[1]);
        }
        else {
            const p = semCodeOrYear.split('-');
            y = parseInt(termPart === '1' ? p[0] : p[1]);
            t = parseInt(termPart);
            fullSemCode = semCodeOrYear + '-' + termPart;
        }
        const fbBase = t === 1 ? new Date(y, 8, 1) : new Date(y, 2, 2);
        const fbdow = fbBase.getDay();
        const fbadd = fbdow === 0 ? -6 : fbdow === 1 ? 0 : 1 - fbdow;
        fbBase.setDate(fbBase.getDate() + fbadd);
        const fb: Date = fbBase;
        // 2) 真实开学日（syncSemesterInfo / 首页从 ehall API 的 cxjcs.do 抓取的 XQKSRQ）：
        //    参考 Flutter 逻辑，直接采用学校校历的真实开学日（对齐到所在周周一），不再做偏差过滤。
        //    只读取“当前学期专用键”，避免手动查看历史学期或同步失败时串用到其他学期的开学日；
        //    缺失时回退到上面的校历兜底。
        const realSd: string = PreferenceUtil.getString(SemesterUtil.startDateKey(fullSemCode), '');
        if (realSd.length >= 10) {
            const dp: string[] = realSd.substring(0, 10).split('-');
            if (dp.length === 3) {
                const ry: number = parseInt(dp[0]);
                const rm: number = parseInt(dp[1]);
                const rd: number = parseInt(dp[2]);
                if (!isNaN(ry) && !isNaN(rm) && !isNaN(rd) && rm >= 1 && rm <= 12 && rd >= 1 && rd <= 31) {
                    const base = new Date(ry, rm - 1, rd);
                    const bdow = base.getDay();
                    const badd = bdow === 0 ? -6 : bdow === 1 ? 0 : 1 - bdow;
                    base.setDate(base.getDate() + badd);
                    return base;
                }
            }
        }
        return fb;
    }
    static calcCurrentWeekFromNow(): number {
        const now = new Date();
        const start = SemesterUtil.getSemesterStartDate(SemesterUtil.getCurrentSemesterCode());
        const swift = PreferenceUtil.getNumber('week_swift', 0);
        const dayMs = 1000 * 60 * 60 * 24;
        const diff = Math.floor((now.getTime() - start.getTime() - swift * 7 * dayMs) / dayMs);
        return Math.max(1, Math.floor(diff / 7) + 1);
    }
    static getCurrentSemesterCode(): string {
        const saved = PreferenceUtil.getString('current_semester');
        if (saved.length > 0)
            return saved;
        const now = new Date();
        const y = now.getFullYear();
        const m = now.getMonth() + 1;
        // 中国高校学制：9月-次年1月为秋季学期，2月-8月为春季学期（8月仍属该学年春季/暑假）
        if (m >= 9)
            return y + '-' + (y + 1) + '-1';
        if (m >= 2 && m <= 8)
            return (y - 1) + '-' + y + '-2';
        return (y - 1) + '-' + y + '-1';
    }
    // 学期标准总周数：优先使用学校系统 cxjcs 返回的 ZZC（同步学期时写入偏好），
    // 无缓存时按西电标准推断（秋季 18 周、春季 20 周、短学期 6 周）
    static getStandardWeekCount(semCode: string): number {
        const cached: number = PreferenceUtil.getNumber(SemesterUtil.weekCountKey(semCode), 0);
        if (cached > 0) {
            return cached;
        }
        const parts: string[] = semCode.split('-');
        const t: number = parts.length >= 3 ? parseInt(parts[2]) : 1;
        if (t === 2)
            return 20; // 春季学期 20 周
        if (t === 3)
            return 6; // 短学期（小学期）约 6 周
        return 18; // 秋季学期 18 周（西电 2025-2026-1 校历真实值）
    }
    static formatSemester(code: string): string {
        const parts: string[] = code.split('-');
        if (parts.length !== 3)
            return code;
        const term: string = parts[2];
        const termName: string = term === '1' ? '秋季学期' : term === '2' ? '春季学期' : '短学期';
        return parts[0] + '-' + parts[1] + ' ' + termName;
    }
    // 根据当前学期代码计算下学期代码
    // e.g. '2025-2026-2' → '2026-2027-1'  or  '2025-2026-1' → '2025-2026-2'
    static getNextSemesterCode(current: string): string {
        const parts: string[] = current.split('-');
        if (parts.length !== 3)
            return current;
        const y1: number = parseInt(parts[0]);
        const y2: number = parseInt(parts[1]);
        const term: number = parseInt(parts[2]);
        if (term === 1) {
            return y1 + '-' + y2 + '-2';
        }
        else {
            return y2 + '-' + (y2 + 1) + '-1';
        }
    }
    // 判断当前日期是否在学期有效范围内（学期开始日 ~ 学期开始日 + maxWeeks*7天）
    static isDateInSemester(code: string, maxWeeks: number): boolean {
        const now: Date = new Date();
        const start: Date = SemesterUtil.getSemesterStartDate(code);
        if (now < start)
            return false;
        const diffDays: number = Math.floor((now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
        return diffDays < maxWeeks * 7;
    }
}
export class EhallService {
    private static inst: EhallService;
    private http = HttpUtil.getInstance();
    private cache = CacheService.getInstance();
    private appSessionUrl: Record<string, string> = {};
    constructor() { }
    clearSessionCache(): void {
        this.appSessionUrl = {};
    }
    static getInstance(): EhallService {
        if (!EhallService.inst)
            EhallService.inst = new EhallService();
        return EhallService.inst;
    }
    private async init(): Promise<void> { await this.cache.init(); }
    async checkEhallLogin(): Promise<boolean> {
        try {
            const resp = await this.http.get('https://ehall.xidian.edu.cn/jsonp/getAppUsageMonitor.json?type=uv', EHALL_HEADERS);
            if (resp.isOk) {
                const raw = resp.body;
                const m = raw.match(/"hasLogin"\s*:\s*(true|false)/);
                if (m) {
                    const hasLogin = m[1] === 'true';
                    return hasLogin;
                }
            }
            return false;
        }
        catch (e) {
            throw new Error('NETWORK_ERROR');
        }
    }
    async tryAutoRestoreLogin(): Promise<boolean> {
        try {
            const verified = await this.checkEhallLogin();
            if (verified) {
                return true;
            }
            const cas = CasLoginService.getInstance();
            const restored = await cas.tryAutoRestoreLogin();
            if (restored) {
                const reVerified = await this.checkEhallLogin();
                if (reVerified) {
                    await cas.syncCookiesToWebView();
                    return true;
                }
            }
            return false;
        }
        catch (e) {
            return false;
        }
    }
    async fetchStudentId(): Promise<string> {
        const cached: string = await PreferenceUtil.getString('ids_account');
        if (cached && cached.length > 0)
            return cached;
        try {
            const resp1 = await this.http.get('https://ehall.xidian.edu.cn/jsonp/userFavoriteApps.json', EHALL_HEADERS);
            if (resp1.isOk) {
                const jsonStr = resp1.body.replace(/^\s*\/\*\*\/\s*\w*\s*\(/, '').replace(/\)\s*;?\s*$/, '');
                const obj = JSON.parse(jsonStr) as Record<string, object>;
                const user = (obj['user'] || obj) as Record<string, string>;
                const sid = user['code'] || user['userId'] || user['userName'] || user['userCode'] || '';
                if (sid) {
                    await PreferenceUtil.putString('ids_account', sid);
                    return sid;
                }
            }
        }
        catch (e) {
        }
        try {
            const resp2 = await this.http.get('https://ehall.xidian.edu.cn/jsonp/getuserinfo.json', EHALL_HEADERS);
            if (resp2.isOk) {
                const jsonStr = resp2.body.replace(/^\s*\/\*\*\/\s*\w*\s*\(/, '').replace(/\)\s*;?\s*$/, '');
                const obj = JSON.parse(jsonStr) as Record<string, object>;
                const user = (obj['user'] || obj) as Record<string, string>;
                const sid = user['code'] || user['userId'] || user['userName'] || user['userCode'] || '';
                if (sid) {
                    await PreferenceUtil.putString('ids_account', sid);
                    return sid;
                }
            }
        }
        catch (e) {
        }
        return '';
    }
    private async activateAppSession(appId: string, force: boolean = false): Promise<void> {
        if (!force && this.appSessionUrl[appId]) {
            return;
        }
        const appPath = APP_PATH_MAP.get(appId) || '/jwapp/sys/wdkb';
        this.appSessionUrl[appId] = appPath;
        const cookiesBefore = this.http.getCookiesForDomain('ehall.xidian.edu.cn');
        if (!force && cookiesBefore.toLowerCase().includes('jsessionid')) {
            return;
        }
        try {
            const resp = await this.http.get('https://ehall.xidian.edu.cn/appShow?appId=' + appId, EHALL_HEADERS);
        }
        catch (e) {
        }
        const cookiesAfter1 = this.http.getCookiesForDomain('ehall.xidian.edu.cn');
        if (cookiesAfter1.toLowerCase().includes('jsessionid')) {
            return;
        }
        try {
            const directUrl = 'https://ehall.xidian.edu.cn' + appPath + '/%2Adefault%2A/index.do';
            const resp2 = await this.http.get(directUrl, EHALL_HEADERS);
            if (resp2.isRedirect && resp2.location) {
                let loc: string = resp2.location;
                if (loc.startsWith('/')) {
                    loc = 'https://ehall.xidian.edu.cn' + loc;
                }
                try {
                    await this.http.get(loc, EHALL_HEADERS);
                }
                catch (e3) {
                }
            }
        }
        catch (e2) {
        }
        const cookiesFinal = this.http.getCookiesForDomain('ehall.xidian.edu.cn');
        const hasModAuth = cookiesFinal.toLowerCase().includes('mod_auth_cas');
        const hasJsession = cookiesFinal.toLowerCase().includes('jsessionid');
    }
    private readonly _appCtx: AppPostContext = new AppPostContext(this.http, (appId: string, force: boolean = false) => this.activateAppSession(appId, force), this.appSessionUrl, TAG);
    private async appPost(path: string, body: Record<string, string>): Promise<HttpResponse> {
        return sharedAppPost(this._appCtx, path, body);
    }
    // 别名（EhallService 保持实例方法签名兼容）
    private findAppIdByPath(path: string): string { return _findAppByPath(path); }
    static extractRaw(body: string): object[] {
        try {
            const obj = JSON.parse(body) as Record<string, object>;
            const datas = obj['datas'];
            if (datas !== null && typeof datas === 'object') {
                const datasMap = datas as Record<string, object>;
                for (const key of Object.keys(datasMap)) {
                    const sub = datasMap[key];
                    if (sub !== null && typeof sub === 'object') {
                        const subMap = sub as Record<string, object>;
                        const rows = subMap['rows'];
                        if (Array.isArray(rows)) {
                            return rows as object[];
                        }
                        const extParams = subMap['extParams'];
                        if (extParams !== null && typeof extParams === 'object') {
                            const extMap = extParams as Record<string, object>;
                            const extRows = extMap['rows'];
                            if (Array.isArray(extRows)) {
                                return extRows as object[];
                            }
                        }
                    }
                }
            }
            for (const second of Object.values(obj)) {
                if (second !== null && typeof second === 'object') {
                    const smap: Record<string, object> = second as Record<string, object>;
                    for (const third of Object.values(smap)) {
                        if (third !== null && typeof third === 'object') {
                            const tmap: Record<string, object> = third as Record<string, object>;
                            const rows = tmap['rows'];
                            if (Array.isArray(rows)) {
                                return rows as object[];
                            }
                        }
                    }
                }
            }
            return [];
        }
        catch (e) {
            return [];
        }
    }
    // ===== 登录后预加载 =====
    /**
     * 把课表与学期信息落盘到共享文件（桌面卡片进程通过 filesDir 读取）。
     */
    static syncClassTableToCard(semCode: string, body: string): void {
        if (semCode.length === 0 || body.length === 0) {
            return;
        }
        PreferenceUtil.saveSharedFile('class_table_' + semCode, body);
        const start: Date = SemesterUtil.getSemesterStartDate(semCode);
        const pad = (n: number): string => n < 10 ? '0' + n : String(n);
        const info: string = JSON.stringify({
            code: semCode,
            start: start.getFullYear() + '-' + pad(start.getMonth() + 1) + '-' + pad(start.getDate()),
            weeks: SemesterUtil.getStandardWeekCount(semCode)
        });
        PreferenceUtil.saveSharedFile('semester_info', info);
        // 主动刷新所有已添加的课程表卡片（实时同步）
        EhallService.refreshClassCards();
    }
    /**
     * 主动刷新所有已添加的课程表卡片（课表变化/日期变化时调用）。
     * formId 列表由卡片扩展在 onAddForm/onRemoveForm 时维护到共享文件。
     */
    static refreshClassCards(): void {
        try {
            const filesDir: string = PreferenceUtil.getFilesDir();
            if (filesDir.length === 0) {
                return;
            }
            const path: string = filesDir + '/form_ids.json';
            let ids: string[] = [];
            try {
                const file: fileIo.File = fileIo.openSync(path, fileIo.OpenMode.READ_ONLY);
                const stat: fileIo.Stat = fileIo.statSync(path);
                const buf: ArrayBuffer = new ArrayBuffer(stat.size);
                fileIo.readSync(file.fd, buf);
                fileIo.closeSync(file);
                const decoder: util.TextDecoder = util.TextDecoder.create('utf-8');
                const text: string = decoder.decodeToString(new Uint8Array(buf));
                if (text.length > 0) {
                    ids = JSON.parse(text) as string[];
                }
            }
            catch (e) {
            }
            if (ids.length === 0) {
                return;
            }
            const semInfo: Record<string, string> = readSemesterInfo(filesDir);
            const cache: string | null = readClassCache(filesDir, semInfo['code'] ?? '');
            const data: FormDataClass = buildFormData(cache, filesDir);
            const binding = createFormBinding(data);
            for (let i: number = 0; i < ids.length; i++) {
                const fid: string = ids[i];
                if (fid.length > 0) {
                    formProvider.updateForm(fid, binding)
                        .then(() => {
                        hilog.info(0xFF00, 'EhallService', 'refreshClassCards updated: ' + fid);
                    })
                        .catch((err: Error) => {
                        hilog.error(0xFF00, 'EhallService', 'refreshClassCards failed: ' + fid + ' ' + JSON.stringify(err));
                    });
                }
            }
        }
        catch (e) {
        }
    }
    /**
     * 同步当前学期：优先采用学校系统返回的学期（本科生 ehall dqxnxq / 研究生 yjspt），
     * 并同步该学期的开学日（cxjcs.do 的 XQKSRQ）与总周数（ZZC）。
     * 返回最终生效的学期代码。
     */
    async syncSemesterInfo(): Promise<string> {
        try {
            let remote: string = '';
            if (PreferenceUtil.getBool('role')) {
                try {
                    remote = await this.getSemesterInfoYjspt();
                }
                catch (e) {
                }
            }
            else {
                try {
                    remote = await this.getSemesterInfoEhall();
                }
                catch (e) {
                }
            }
            const local: string = PreferenceUtil.getString('current_semester');
            const effective: string = remote.length > 0
                ? SemesterUtil.latestSemester(remote, local)
                : (local.length > 0 ? local : SemesterUtil.getCurrentSemesterCode());
            if (effective.length > 0) {
                PreferenceUtil.putString('current_semester', effective);
            }
            // 同步开学日与总周数（后台拉取，不阻塞）
            if (!PreferenceUtil.getBool('role')) {
                ClassService.getInstance().getSemesterCalendar(effective).then((cal: SemesterCalendar | null) => {
                    if (cal !== null) {
                        SemesterUtil.rememberCalendar(effective, cal.startDate, cal.weekCount);
                    }
                }).catch((_e: Error) => {
                });
            }
            return effective;
        }
        catch (e) {
            return SemesterUtil.getCurrentSemesterCode();
        }
    }
    async preloadAllData(): Promise<void> {
        if (AppStorage.get('preload_status') === 'loading') {
            return;
        }
        AppStorage.setOrCreate('preload_status', 'loading');
        AppStorage.setOrCreate('preload_progress', '课表');
        try {
            // 先同步学校系统的当前学期（对齐 Flutter SemesterController）
            const semCode: string = await this.syncSemesterInfo();
            const sid: string = await this.fetchStudentId();
            if (!sid) {
                PreferenceUtil.putString('preload_status', '');
                return;
            }
            // 顺序预加载：课表 → 考试 → 实验，进度逐步推进
            // 注意：必须 await 整条链，否则 preloadAllData 会在数据拉完前就 resolve，
            // 导致调用方（如首页自动同步日历）读到旧缓存
            await ClassService.getInstance().getClassTable(semCode, sid, true).then((body: string) => {
                // 课表落盘，供桌面卡片读取
                EhallService.syncClassTableToCard(semCode, body);
                AppStorage.setOrCreate('preload_progress', '考试');
                AppStorage.setOrCreate('ct_updated', String(Date.now()));
                return ExamService.getInstance().getExamSchedule(semCode);
            }).then((raw: string) => {
                if (raw && raw.length > 100) {
                    PreferenceUtil.putString('exam_schedule_cache', raw);
                    PreferenceUtil.saveSharedFile('exam_schedule', raw);
                }
                else {
                }
                AppStorage.setOrCreate('preload_progress', '实验');
                return ExperimentService.getInstance().preloadDirect();
            }).then(() => {
                AppStorage.setOrCreate('preload_status', 'done');
            }).catch((e: Error) => {
                AppStorage.setOrCreate('preload_status', 'done');
            });
        }
        catch (e) {
            AppStorage.setOrCreate('preload_status', 'done');
        }
    }
    // ==================== 研究生 (yjspt) API ====================
    /**
     * 本科生：从 ehall 获取当前学期代码（dqxnxq.do 的 DM），
     * 与 Flutter EhallSession.getSemesterInfoEhall 对齐。
     */
    async getSemesterInfoEhall(): Promise<string> {
        await this.init();
        try {
            await this.activateAppSession(EHALL_APP_CLASS_TABLE);
        }
        catch (e) {
        }
        const resp: HttpResponse = await this.appPost('/jwapp/sys/wdkb/modules/jshkcb/dqxnxq.do', {});
        const obj: Record<string, Object> = JSON.parse(resp.body) as Record<string, Object>;
        const datas: Record<string, Object> = obj['datas'] as Record<string, Object>;
        const dqxnxq: Record<string, Object> = datas['dqxnxq'] as Record<string, Object>;
        const rows: Object[] = dqxnxq['rows'] as Object[];
        if (rows.length > 0) {
            const r0: Record<string, Object> = rows[0] as Record<string, Object>;
            const dm: string = String(r0['DM'] ?? '');
            if (dm.length > 0) {
                return dm;
            }
        }
        return '';
    }
    async getSemesterInfoYjspt(): Promise<string> {
        const cas = CasLoginService.getInstance();
        const http = HttpUtil.getInstance();
        // 先走 portal 页面建立完整 session（处理 CAS OAuth 重定向链）
        await cas.navigateToYjspt('https://yjspt.xidian.edu.cn/gsapp/sys/yjsemaphome/portal/index.do');
        const emptyBody: Object = new Object();
        const resp: HttpResponse = await http.post('https://yjspt.xidian.edu.cn/gsapp/sys/yjsemaphome/modules/pubWork/getUserInfo.do', emptyBody);
        const data: Record<string, Object> = resp.json<Record<string, Object>>();
        if (data['code'] as string !== '0') {
            throw new Error('getSemesterInfoYjspt failed: ' + String(data['msg']));
        }
        const info: Record<string, Object> = data['data'] as Record<string, Object>;
        return info['xnxqdm'] as string;
    }
    async clearCache(): Promise<void> {
        await this.cache.clear();
        this.appSessionUrl = {};
    }
}
