import SettingsItemData from './SettingsItemData';

export class SettingsItems {
  getSettingsItems(): Array<Array<SettingsItemData>> {
    const items: SettingsItemData[][] = [
      [
        new SettingsItemData('aboutus', $r('app.media.document_outline'), '#0f4c81', '关于程序', ''),
        new SettingsItemData('update', $r('app.media.update_outline'), '#88b04b', '检查更新', '')
      ],
      [
        new SettingsItemData('pepwd', $r('app.media.password_outline'), '#000000', '体育系统密码设置', ''),
        new SettingsItemData('phypwd', $r('app.media.password_outline'), '#000000', '物理实验密码设置', ''),
        new SettingsItemData('dianfeiroom', $r('app.media.account_outline'), '#000000', '电费账号设置', '默认自动获取'),
        new SettingsItemData('dianfeipwd', $r('app.media.password_outline'), '#000000', '电费密码设置', '默认123456'),
        new SettingsItemData('internetpwd', $r('app.media.password_outline'), '#000000', '校园网密码设置', '')
      ],
      [
        new SettingsItemData('themecolor', $r('app.media.theme_outline'), '#000000', '主题颜色', '默认颜色'),
        new SettingsItemData('darkmode', $r('app.media.darkmode_outline'), '#000000', '深色模式', '跟随系统'),
        new SettingsItemData('language', $r('app.media.language_outline'), '#000000', '语言Language', '跟随系统')
      ],
      [
        new SettingsItemData('clsbgswitch', $r('app.media.picture_outline'), '#000000', '开启课表背景图', 'switch'),
        new SettingsItemData('clsbgselect', $r('app.media.picture2_outline'), '#000000', '课表背景图选择', ''),
        new SettingsItemData('forumtab', $r('app.media.forum_outline'), '#000000', '在底部展示睿思论坛', 'switch')
      ],
      [
        new SettingsItemData('refreshclstab', $r('app.media.refresh_outline'), '#009B77', '手动强制刷新课表', ''),
        new SettingsItemData('clean', $r('app.media.clean_outline'), '#F0C05A', '清除缓存并重启应用', ''),
        new SettingsItemData('logout', $r('app.media.poweroff_outline'), '#BF1932', '退出登录并重启应用', '')
      ]
    ];
    return items;
  }
}

export default new SettingsItems();
