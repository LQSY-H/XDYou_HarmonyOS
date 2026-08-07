import SettingsItemData from "@normalized:N&&&entry/src/main/ets/viewmodel/SettingsItemData&";
export class SettingsItems {
    getSettingsItems(): Array<Array<SettingsItemData>> {
        const items: SettingsItemData[][] = [
            [
                new SettingsItemData('aboutus', { "id": 16777423, "type": 20000, params: [], "bundleName": "com.lqsy.xdyou", "moduleName": "entry" }, '#0f4c81', '关于程序', ''),
                new SettingsItemData('update', { "id": 16777432, "type": 20000, params: [], "bundleName": "com.lqsy.xdyou", "moduleName": "entry" }, '#88b04b', '检查更新', '')
            ],
            [
                new SettingsItemData('pepwd', { "id": 16777426, "type": 20000, params: [], "bundleName": "com.lqsy.xdyou", "moduleName": "entry" }, '#000000', '体育系统密码设置', ''),
                new SettingsItemData('phypwd', { "id": 16777426, "type": 20000, params: [], "bundleName": "com.lqsy.xdyou", "moduleName": "entry" }, '#000000', '物理实验密码设置', ''),
                new SettingsItemData('dianfeiroom', { "id": 16777420, "type": 20000, params: [], "bundleName": "com.lqsy.xdyou", "moduleName": "entry" }, '#000000', '电费账号设置', '默认自动获取'),
                new SettingsItemData('dianfeipwd', { "id": 16777426, "type": 20000, params: [], "bundleName": "com.lqsy.xdyou", "moduleName": "entry" }, '#000000', '电费密码设置', '默认123456'),
                new SettingsItemData('internetpwd', { "id": 16777426, "type": 20000, params: [], "bundleName": "com.lqsy.xdyou", "moduleName": "entry" }, '#000000', '校园网密码设置', '')
            ],
            [
                new SettingsItemData('themecolor', { "id": 16777431, "type": 20000, params: [], "bundleName": "com.lqsy.xdyou", "moduleName": "entry" }, '#000000', '主题颜色', '默认颜色'),
                new SettingsItemData('darkmode', { "id": 16777422, "type": 20000, params: [], "bundleName": "com.lqsy.xdyou", "moduleName": "entry" }, '#000000', '深色模式', '跟随系统'),
                new SettingsItemData('language', { "id": 16777425, "type": 20000, params: [], "bundleName": "com.lqsy.xdyou", "moduleName": "entry" }, '#000000', '语言Language', '跟随系统')
            ],
            [
                new SettingsItemData('clsbgswitch', { "id": 16777428, "type": 20000, params: [], "bundleName": "com.lqsy.xdyou", "moduleName": "entry" }, '#000000', '开启课表背景图', 'switch'),
                new SettingsItemData('clsbgselect', { "id": 16777427, "type": 20000, params: [], "bundleName": "com.lqsy.xdyou", "moduleName": "entry" }, '#000000', '课表背景图选择', ''),
                new SettingsItemData('forumtab', { "id": 16777424, "type": 20000, params: [], "bundleName": "com.lqsy.xdyou", "moduleName": "entry" }, '#000000', '在底部展示睿思论坛', 'switch')
            ],
            [
                new SettingsItemData('refreshclstab', { "id": 16777430, "type": 20000, params: [], "bundleName": "com.lqsy.xdyou", "moduleName": "entry" }, '#009B77', '手动强制刷新课表', ''),
                new SettingsItemData('clean', { "id": 16777421, "type": 20000, params: [], "bundleName": "com.lqsy.xdyou", "moduleName": "entry" }, '#F0C05A', '清除缓存并重启应用', ''),
                new SettingsItemData('logout', { "id": 16777429, "type": 20000, params: [], "bundleName": "com.lqsy.xdyou", "moduleName": "entry" }, '#BF1932', '退出登录并重启应用', '')
            ]
        ];
        return items;
    }
}
export default new SettingsItems();
