/**
 * 日期与格式化工具。
 */
export class DateUtil {
  /** Date -> yyyy-MM-dd */
  static formatDate(date: Date): string {
    const y: string = date.getFullYear().toString();
    const m: string = DateUtil.pad(date.getMonth() + 1);
    const d: string = DateUtil.pad(date.getDate());
    return y + '-' + m + '-' + d;
  }

  static pad(n: number): string {
    return n < 10 ? '0' + n.toString() : n.toString();
  }

  /** 周几（1=周一 ... 7=周日） */
  static dayOfWeek(date: Date): number {
    const dow: number = date.getDay();
    return dow === 0 ? 7 : dow;
  }

  static weekNameCn(day: number): string {
    const names: string[] = ['', '周一', '周二', '周三', '周四', '周五', '周六', '周日'];
    return day >= 1 && day <= 7 ? names[day] : '';
  }

  /** 分钟数 -> "HH:mm" */
  static formatMinute(minute: number): string {
    const h: string = DateUtil.pad(Math.floor(minute / 60));
    const m: string = DateUtil.pad(minute % 60);
    return h + ':' + m;
  }

  /** "HH:mm" -> 当天分钟数 */
  static parseClock(text: string): number {
    const parts: string[] = text.split(':');
    if (parts.length !== 2) return 0;
    const h: number = parseInt(parts[0]);
    const m: number = parseInt(parts[1]);
    if (isNaN(h) || isNaN(m)) return 0;
    return h * 60 + m;
  }
}
