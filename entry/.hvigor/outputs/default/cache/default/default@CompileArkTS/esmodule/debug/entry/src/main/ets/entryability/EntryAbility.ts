import type AbilityConstant from "@ohos:app.ability.AbilityConstant";
import UIAbility from "@ohos:app.ability.UIAbility";
import type Want from "@ohos:app.ability.Want";
import hilog from "@ohos:hilog";
import type window from "@ohos:window";
import { PreferenceUtil } from "@normalized:N&&&entry/src/main/ets/common/database/PreferenceUtil&";
import { EhallService } from "@normalized:N&&&entry/src/main/ets/services/EhallService&";
const DOMAIN: number = 0x0000;
const TAG: string = 'EntryAbility';
export default class EntryAbility extends UIAbility {
    onCreate(want: Want, launchParam: AbilityConstant.LaunchParam): void {
        hilog.info(DOMAIN, TAG, 'Ability onCreate');
        PreferenceUtil.init(this.context).then(() => {
            // 打开应用时立即刷新一次桌面卡片（课表变化也会实时触发）
            EhallService.refreshClassCards();
        });
    }
    onDestroy(): void {
        hilog.info(DOMAIN, TAG, 'Ability onDestroy');
    }
    onWindowStageCreate(windowStage: window.WindowStage): void {
        windowStage.loadContent('pages/Index', (err) => {
            if (err.code) {
                hilog.error(DOMAIN, TAG, 'Failed to load content. Cause: %{public}s', JSON.stringify(err));
                return;
            }
            hilog.info(DOMAIN, TAG, 'Succeeded in loading content.');
        });
    }
    onWindowStageDestroy(): void {
        hilog.info(DOMAIN, TAG, 'Ability onWindowStageDestroy');
    }
    onForeground(): void {
        hilog.info(DOMAIN, TAG, 'Ability onForeground');
        // 每次回到前台也刷新桌面卡片
        EhallService.refreshClassCards();
    }
    onBackground(): void {
        hilog.info(DOMAIN, TAG, 'Ability onBackground');
    }
}
