import promptAction from "@ohos:promptAction";
/**
 * 统一 Toast 封装，避免页面内重复引用 promptAction。
 */
export class ToastUtil {
    static show(message: string, duration: number = 2000): void {
        try {
            promptAction.showToast({ message: message, duration: duration });
        }
        catch (e) {
            // Toast 失败不影响业务
        }
    }
}
