import formBindingData from "@ohos:app.form.formBindingData";
import fileIo from "@ohos:file.fs";
import util from "@ohos:util";
import hilog from "@ohos:hilog";
const TAG: string = 'ClassFormData';
const DOMAIN: number = 0xFF00;
// 节次时间表（与主应用 SYSJ_SECTION_TIMES 一致）
export const SECTION_TIMES: string[] = [
    '',
    '08:30-09:15',
    '09:20-10:05',
    '10:25-11:10',
    '11:15-12:00',
    '14:00-14:45',
    '14:50-15:35',
    '15:55-16:40',
    '16:45-17:30',
    '19:00-19:45',
    '19:55-20:35',
    '20:40-21:25'
];
export class FormDataClass {
    todayNames: string[] = [];
    todayTimes: string[] = [];
    todayRooms: string[] = [];
    todayStarts: number[] = [];
    todayCount: number = 0;
    tomorrowNames: string[] = [];
    tomorrowTimes: string[] = [];
    tomorrowRooms: string[] = [];
    tomorrowStarts: number[] = [];
    tomorrowCount: number = 0;
    weekLabel: string = '';
    dateLabel: string = '';
    lastRefresh: string = '';
    isEmpty: boolean = true;
    isWeekend: boolean = false;
}
// 读取主应用落盘的课表共享文件（filesDir 为主应用/卡片共享目录）
export function readClassCache(filesDir: string, semCode: string): string | null {
    if (filesDir.length === 0) {
        return null;
    }
    const path: string = filesDir + '/class_table_' + semCode + '.json';
    try {
        const file: fileIo.File = fileIo.openSync(path, fileIo.OpenMode.READ_ONLY);
        const stat: fileIo.Stat = fileIo.statSync(path);
        const buf: ArrayBuffer = new ArrayBuffer(stat.size);
        fileIo.readSync(file.fd, buf);
        fileIo.closeSync(file);
        const decoder: util.TextDecoder = util.TextDecoder.create('utf-8');
        const result: string = decoder.decodeToString(new Uint8Array(buf));
        if (result.length > 0 && result.charCodeAt(0) === 0xFEFF) {
            return result.substring(1);
        }
        return result;
    }
    catch (e) {
        hilog.warn(DOMAIN, TAG, 'readClassCache failed: ' + JSON.stringify(e));
        return null;
    }
}
// 读取主应用落盘的学期信息（当前学期代码、开学日、总周数）
export function readSemesterInfo(filesDir: string): Record<string, string> {
    if (filesDir.length === 0) {
        return {};
    }
    const path: string = filesDir + '/semester_info.json';
    const empty: Record<string, string> = {};
    try {
        const file: fileIo.File = fileIo.openSync(path, fileIo.OpenMode.READ_ONLY);
        const stat: fileIo.Stat = fileIo.statSync(path);
        const buf: ArrayBuffer = new ArrayBuffer(stat.size);
        fileIo.readSync(file.fd, buf);
        fileIo.closeSync(file);
        const decoder: util.TextDecoder = util.TextDecoder.create('utf-8');
        const text: string = decoder.decodeToString(new Uint8Array(buf));
        const obj: Record<string, Object> = JSON.parse(text) as Record<string, Object>;
        empty['code'] = String(obj['code'] ?? '');
        empty['start'] = String(obj['start'] ?? '');
        empty['weeks'] = String(obj['weeks'] ?? '');
        return empty;
    }
    catch (e) {
        return empty;
    }
}
// 开学日字符串（YYYY-MM-DD）转 Date（对齐到周一）
function startDateToMonday(start: string): Date {
    const dp: string[] = start.substring(0, 10).split('-');
    const y: number = parseInt(dp[0]);
    const m: number = parseInt(dp[1]);
    const d: number = parseInt(dp[2]);
    if (isNaN(y) || isNaN(m) || isNaN(d)) {
        return new Date();
    }
    const base: Date = new Date(y, m - 1, d);
    const bdow: number = base.getDay();
    const badd: number = bdow === 0 ? -6 : bdow === 1 ? 0 : 1 - bdow;
    base.setDate(base.getDate() + badd);
    return base;
}
// 计算当前周（基于开学日）
export function calcCurrentWeek(startStr: string): number {
    const start: Date = startDateToMonday(startStr);
    const now: Date = new Date();
    const diff: number = Math.floor((now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    return Math.max(1, Math.floor(diff / 7) + 1);
}
// 解析周次位图 "011110..." 或文本 "1-18"
function parseWeekStr(skzc: string, maxWeeks: number): boolean[] {
    const list: boolean[] = [];
    for (let i: number = 0; i <= maxWeeks; i++) {
        list.push(false);
    }
    if (!skzc || skzc.length === 0) {
        return list;
    }
    if (skzc.indexOf(',') < 0 && skzc.indexOf('-') < 0) {
        let isBitmap: boolean = true;
        for (let c: number = 0; c < skzc.length; c++) {
            const ch: string = skzc[c];
            if (ch !== '0' && ch !== '1') {
                isBitmap = false;
                break;
            }
        }
        if (isBitmap) {
            for (let i: number = 0; i < skzc.length && i < maxWeeks; i++) {
                if (skzc[i] === '1') {
                    list[i + 1] = true;
                }
            }
            return list;
        }
    }
    const parts: string[] = skzc.split(',');
    for (let p: number = 0; p < parts.length; p++) {
        const seg: string = parts[p].trim();
        if (seg.length === 0) {
            continue;
        }
        const dash: number = seg.indexOf('-');
        if (dash > 0) {
            const start: number = parseInt(seg.substring(0, dash)) || 0;
            const end: number = parseInt(seg.substring(dash + 1)) || 0;
            for (let w: number = start; w <= end && w <= maxWeeks; w++) {
                list[w] = true;
            }
        }
        else {
            const w: number = parseInt(seg) || 0;
            if (w > 0 && w <= maxWeeks) {
                list[w] = true;
            }
        }
    }
    return list;
}
function sortEntries(names: string[], times: string[], rooms: string[], starts: number[]): void {
    const len: number = names.length;
    if (len <= 1) {
        return;
    }
    const idx: number[] = [];
    for (let i: number = 0; i < len; i++) {
        idx.push(i);
    }
    for (let i: number = 0; i < len - 1; i++) {
        for (let j: number = i + 1; j < len; j++) {
            if (starts[idx[j]] < starts[idx[i]]) {
                const tmp: number = idx[i];
                idx[i] = idx[j];
                idx[j] = tmp;
            }
        }
    }
    const n2: string[] = [];
    const t2: string[] = [];
    const r2: string[] = [];
    const s2: number[] = [];
    for (let i: number = 0; i < len; i++) {
        n2.push(names[idx[i]]);
        t2.push(times[idx[i]]);
        r2.push(rooms[idx[i]]);
        s2.push(starts[idx[i]]);
    }
    for (let i: number = 0; i < len; i++) {
        names[i] = n2[i];
        times[i] = t2[i];
        rooms[i] = r2[i];
        starts[i] = s2[i];
    }
}
// 判断某节课是否已结束（用于今日课程隐去）
function isClassEnded(endSec: number): boolean {
    if (endSec < 1 || endSec >= SECTION_TIMES.length) {
        return false;
    }
    const endStr: string = SECTION_TIMES[endSec].split('-')[1] ?? '';
    const parts: string[] = endStr.split(':');
    if (parts.length !== 2) {
        return false;
    }
    const endMin: number = parseInt(parts[0]) * 60 + parseInt(parts[1]);
    const now: Date = new Date();
    const nowMin: number = now.getHours() * 60 + now.getMinutes();
    return nowMin > endMin;
}
export function buildFormData(cache: string | null, filesDir: string): FormDataClass {
    const form: FormDataClass = new FormDataClass();
    const semInfo: Record<string, string> = readSemesterInfo(filesDir);
    const semCode: string = semInfo['code'] ?? '';
    const startStr: string = semInfo['start'] ?? '';
    const maxWeeks: number = parseInt(semInfo['weeks'] ?? '20') || 20;
    const currentWeek: number = calcCurrentWeek(startStr);
    form.weekLabel = '第' + currentWeek + '周';
    const now: Date = new Date();
    const WDAYS: string[] = ['日', '一', '二', '三', '四', '五', '六'];
    form.dateLabel = (now.getMonth() + 1) + '月' + now.getDate() + '日 周' + WDAYS[now.getDay()];
    // 本地星期（1=周一 ... 7=周日）
    const localDay: number = (() => {
        const utcDay: number = now.getUTCDay();
        const utcH: number = now.getUTCHours();
        const tzOffsetH: number = -now.getTimezoneOffset() / 60;
        const localH: number = utcH + tzOffsetH;
        let d: number = utcDay;
        if (localH >= 24) {
            d = (d + 1) % 7;
        }
        else if (localH < 0) {
            d = (d + 6) % 7;
        }
        return d === 0 ? 7 : d;
    })();
    form.isWeekend = (localDay === 6 || localDay === 7);
    const hh: string = now.getHours() < 10 ? '0' + now.getHours() : String(now.getHours());
    const mm: string = now.getMinutes() < 10 ? '0' + now.getMinutes() : String(now.getMinutes());
    form.lastRefresh = (now.getMonth() + 1) + '月' + now.getDate() + '日 ' + hh + ':' + mm;
    if (!cache || cache.length === 0 || semCode.length === 0) {
        form.isEmpty = true;
        return form;
    }
    try {
        const obj: Record<string, Object> = JSON.parse(cache) as Record<string, Object>;
        const datas: Object = obj['datas'];
        if (!datas || typeof datas !== 'object') {
            form.isEmpty = true;
            return form;
        }
        const datasMap: Record<string, Object> = datas as Record<string, Object>;
        const keys: string[] = Object.keys(datasMap);
        if (keys.length === 0) {
            form.isEmpty = true;
            return form;
        }
        const subObj: Object = datasMap[keys[0]];
        if (!subObj || typeof subObj !== 'object') {
            form.isEmpty = true;
            return form;
        }
        const subMap: Record<string, Object> = subObj as Record<string, Object>;
        const rows: Object[] = subMap['rows'] as Object[];
        if (!Array.isArray(rows)) {
            form.isEmpty = true;
            return form;
        }
        const todayWeekday: number = localDay;
        const tomorrowWeekday: number = todayWeekday === 7 ? 1 : todayWeekday + 1;
        for (let i: number = 0; i < rows.length; i++) {
            const r: Record<string, string> = rows[i] as Record<string, string>;
            const name: string = r['KCM'] || '';
            const weekday: number = parseInt(r['SKXQ']) || 0;
            const startSec: number = parseInt(r['KSJC']) || 0;
            const endSec: number = parseInt(r['JSJC']) || 0;
            const classroom: string = r['JASMC'] || '';
            const skzc: string = r['SKZC'] || '';
            if (weekday < 1 || weekday > 7 || startSec < 1) {
                continue;
            }
            const weekList: boolean[] = parseWeekStr(skzc, maxWeeks);
            if (!weekList[currentWeek]) {
                continue;
            }
            let timeStr: string = '';
            if (startSec > 0 && startSec < SECTION_TIMES.length && endSec > 0 && endSec < SECTION_TIMES.length) {
                timeStr = SECTION_TIMES[startSec].split('-')[0] + '~' + SECTION_TIMES[endSec].split('-')[1];
            }
            if (weekday === todayWeekday) {
                // 今日课程：已结束的课程不再显示（实时隐去）
                if (isClassEnded(endSec)) {
                    continue;
                }
                form.todayNames.push(name);
                form.todayTimes.push(timeStr);
                form.todayRooms.push(classroom);
                form.todayStarts.push(startSec);
            }
            else if (weekday === tomorrowWeekday) {
                form.tomorrowNames.push(name);
                form.tomorrowTimes.push(timeStr);
                form.tomorrowRooms.push(classroom);
                form.tomorrowStarts.push(startSec);
            }
        }
        form.todayCount = form.todayNames.length;
        form.tomorrowCount = form.tomorrowNames.length;
        sortEntries(form.todayNames, form.todayTimes, form.todayRooms, form.todayStarts);
        sortEntries(form.tomorrowNames, form.tomorrowTimes, form.tomorrowRooms, form.tomorrowStarts);
        form.isEmpty = form.todayNames.length === 0 && form.tomorrowNames.length === 0;
    }
    catch (e) {
        hilog.error(DOMAIN, TAG, 'parse cache failed: ' + JSON.stringify(e));
        form.isEmpty = true;
    }
    return form;
}
// 构建 formBindingData（主应用主动刷新卡片也用）
export function createFormBinding(data: FormDataClass): formBindingData.FormBindingData {
    return formBindingData.createFormBindingData(data);
}
