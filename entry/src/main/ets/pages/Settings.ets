import { router, promptAction } from '@kit.ArkUI';
import { common, ConfigurationConstant } from '@kit.AbilityKit';
import { photoAccessHelper } from '@kit.MediaLibraryKit';
import { fileUri } from '@kit.CoreFileKit';
import SettingsItems from '../viewmodel/SettingsItems';
import SettingsItemData from '../viewmodel/SettingsItemData';
import { PreferenceUtil } from '../common/database/PreferenceUtil';
import { HttpUtil } from '../common/network/HttpUtil';
import { CacheService } from '../services/CacheService';
import { VersionService } from '../services/VersionService';
import { ToastUtil } from '../common/utils/ToastUtil';

const ACCENT_PRESETS: string[] = ['#3f5f90', '#2979FF', '#7C4DFF', '#00897B', '#F4511E', '#C2185B'];

/**
 * 设置页：密码/账号、个性化、课表背景、维护、关于。
 * 功能均已实现（主题色/深色模式/语言/课表背景/强制刷新等）。
 */
@Component
export default struct Settings {
  @State showPwdDialog: boolean = false;
  @State pwdTitle: string = '';
  @State pwdKey: string = '';
  @State pwdInput: string = '';
  @State showAccountDialog: boolean = false;
  @State campusInput: string = '北';
  @State buildingInput: string = '';
  @State roomInput: string = '';
  @State showColorDialog: boolean = false;
  @State showModeDialog: boolean = false;
  @State showLanguageDialog: boolean = false;
  @State showBgDialog: boolean = false;
  @State bgShow: boolean = false;
  @State bgPath: string = '';
  @State accentColor: string = PreferenceUtil.getString('accent_color', '#3f5f90');

  @Builder
  settingCell(item: SettingsItemData) {
    Row() {
      Row() {
        Image(item.img)
          .fillColor(item.imgcolor)
          .height(22)
          .margin({ left: 8, right: 12 })
        Text(item.title)
          .fontSize(16)
      }

      if (item.subtitle === 'switch') {
        Toggle({
          type: ToggleType.Switch,
          isOn: item.id === 'forumtab'
            ? PreferenceUtil.getBool('show_ruisi_tab', true)
            : PreferenceUtil.getBool('class_bg_show', false)
        })
          .onChange((value: boolean) => {
            if (item.id === 'forumtab') {
              PreferenceUtil.putBool('show_ruisi_tab', value);
              AppStorage.setOrCreate('show_ruisi_tab', value);
              ToastUtil.show(value ? '已开启底部睿思论坛' : '已关闭底部睿思论坛');
            } else {
              this.openBgDialog(value);
            }
          })
      } else {
        Row() {
          Text(item.subtitle)
            .fontSize(14)
            .fontColor('#222222')
            .margin({ right: 4 })
          Image($r('app.media.rightbutton'))
            .fillColor('#3f5f90')
            .width(12)
            .height(24)
            .margin({ right: 8 })
        }
        .justifyContent(FlexAlign.End)
      }
    }
    .justifyContent(FlexAlign.SpaceBetween)
    .width('100%')
    .padding({ left: 8, right: 8 })
  }

  MenuItemClick(item: SettingsItemData): void {
    switch (item.id) {
      case 'pepwd':
        this.openPwd('体育系统密码设置', 'sport_password');
        break
      case 'phypwd':
        this.openPwd('物理实验密码设置', 'physics_pwd');
        break
      case 'dianfeiroom':
        this.openAccount();
        break
      case 'dianfeipwd':
        this.openPwd('电费密码设置', 'electricity_password');
        break
      case 'internetpwd':
        this.openPwd('校园网密码设置', 'schoolnet_password');
        break
      case 'themecolor':
        this.showColorDialog = true;
        break
      case 'darkmode':
        this.showModeDialog = true;
        break
      case 'language':
        this.showLanguageDialog = true;
        break
      case 'clsbgswitch':
        this.openBgDialog(false);
        break
      case 'clsbgselect':
        this.selectBgImage();
        break
      case 'refreshclstab':
        this.forceRefreshClasstable();
        break
      case 'clean':
        this.cleanCache();
        break
      case 'logout':
        this.logout();
        break
      case 'aboutus':
        router.pushUrl({ url: 'pages/About' });
        break
      case 'update':
        this.checkUpdate();
        break
    }
  }

  // ==================== 密码设置 ====================

  private openPwd(title: string, key: string): void {
    this.pwdTitle = title;
    this.pwdKey = key;
    this.pwdInput = PreferenceUtil.getString(key);
    this.showPwdDialog = true;
  }

  private savePwd(): void {
    PreferenceUtil.putString(this.pwdKey, this.pwdInput);
    PreferenceUtil.putBool(this.pwdKey + '_set', this.pwdInput.length > 0);
    this.showPwdDialog = false;
    ToastUtil.show('已保存');
  }

  // ==================== 电费账号 ====================

  private openAccount(): void {
    const saved: string = PreferenceUtil.getString('electricity_account');
    const parts: string[] = saved.split('-');
    this.campusInput = parts.length >= 3 ? parts[0] : '北';
    this.buildingInput = parts.length >= 3 ? parts[1] : '';
    this.roomInput = parts.length >= 3 ? parts[2] : '';
    this.showAccountDialog = true;
  }

  private saveAccount(): void {
    const v: string = this.campusInput.trim() + '-' + this.buildingInput.trim() + '-' + this.roomInput.trim();
    PreferenceUtil.putString('electricity_account', v);
    this.showAccountDialog = false;
    ToastUtil.show('电费账号已保存');
  }

  // ==================== 个性化 ====================

  private applyAccent(color: string): void {
    this.accentColor = color;
    PreferenceUtil.putString('accent_color', color);
    AppStorage.setOrCreate('accent_color', color);
    this.showColorDialog = false;
    ToastUtil.show('主题颜色已切换');
  }

  private applyMode(mode: string): void {
    PreferenceUtil.putString('theme_mode', mode);
    this.showModeDialog = false;
    try {
      const ctx = this.getUIContext().getHostContext() as common.UIAbilityContext;
      if (ctx) {
        let colorMode: number = ConfigurationConstant.ColorMode.COLOR_MODE_NOT_SET;
        if (mode === 'light') {
          colorMode = ConfigurationConstant.ColorMode.COLOR_MODE_LIGHT;
        } else if (mode === 'dark') {
          colorMode = ConfigurationConstant.ColorMode.COLOR_MODE_DARK;
        }
        ctx.getApplicationContext().setColorMode(colorMode);
      }
    } catch (e) {
    }
    ToastUtil.show('深色模式已切换');
  }

  private applyLanguage(lang: string): void {
    PreferenceUtil.putString('language', lang);
    this.showLanguageDialog = false;
    ToastUtil.show(lang === 'zh' ? '已切换为简体中文' : (lang === 'en' ? 'Switched to English' : '已跟随系统'));
  }

  // ==================== 课表背景图 ====================

  private openBgDialog(value: boolean): void {
    this.bgShow = PreferenceUtil.getBool('class_bg_show', false);
    this.bgPath = PreferenceUtil.getString('class_bg_path');
    if (value) {
      this.bgShow = true;
    }
    this.showBgDialog = true;
  }

  private saveBg(): void {
    if (this.bgShow && this.bgPath.length === 0) {
      ToastUtil.show('请先选择一张图片');
      return;
    }
    PreferenceUtil.putBool('class_bg_show', this.bgShow);
    PreferenceUtil.putString('class_bg_path', this.bgPath);
    this.showBgDialog = false;
    ToastUtil.show('课表背景已保存');
  }

  private async selectBgImage(): Promise<void> {
    try {
      const options = new photoAccessHelper.PhotoSelectOptions();
      options.MIMEType = photoAccessHelper.PhotoViewMIMETypes.IMAGE_TYPE;
      options.maxSelectNumber = 1;
      const picker = new photoAccessHelper.PhotoViewPicker();
      const result = await picker.select(options);
      if (result.photoUris.length > 0) {
        const path: string = new fileUri.FileUri(result.photoUris[0]).path;
        this.bgPath = path;
        this.bgShow = true;
        ToastUtil.show('已选择图片');
      }
    } catch (e) {
      ToastUtil.show('选择图片失败');
    }
  }

  // ==================== 维护 ====================

  private forceRefreshClasstable(): void {
    this.getUIContext().getPromptAction().showDialog({
      title: '确定强制刷新课表？',
      message: '可能耗时较久，等上几秒就好。\n',
      buttons: [
        { text: '取消', color: '#000000' },
        { text: '确定', color: '#000000' }
      ]
    }).then((res) => {
      if (res.index === 1) {
        CacheService.getInstance().init().then(() => {
          CacheService.getInstance().clear();
        });
        ToastUtil.show('已清除课表缓存，请重新打开课表');
      }
    });
  }

  private cleanCache(): void {
    this.getUIContext().getPromptAction().showDialog({
      title: '确定清除缓存并重启应用?',
      message: '可解决应用出现的一些问题\n',
      buttons: [
        { text: '取消', color: '#000000' },
        { text: '确定', color: '#ffffbd00' }
      ]
    }).then((res) => {
      if (res.index === 1) {
        this.doCleanCache();
      }
    });
  }

  private async doCleanCache(): Promise<void> {
    try {
      await CacheService.getInstance().init();
      await CacheService.getInstance().clear();
      await HttpUtil.getInstance().clearCookies();
      await PreferenceUtil.delete('exam_schedule_cache');
      await PreferenceUtil.delete('sysj_exp_cache');
      await PreferenceUtil.delete('physics_exp_cache');
      ToastUtil.show('缓存已清除');
    } catch (e) {
      ToastUtil.show('清除失败');
    }
  }

  private logout(): void {
    this.getUIContext().getPromptAction().showDialog({
      title: '确定退出登录并重启应用?',
      message: '用于切换账号或者应用出现一些问题时\n',
      buttons: [
        { text: '取消', color: '#000000' },
        { text: '确定', color: '#ffff0000' }
      ]
    }).then((res) => {
      if (res.index === 1) {
        this.doLogout();
      }
    });
  }

  private async doLogout(): Promise<void> {
    try {
      await HttpUtil.getInstance().clearCookies();
      await PreferenceUtil.delete('is_logged_in');
      await PreferenceUtil.delete('is_guest');
      await PreferenceUtil.delete('login_password');
      await PreferenceUtil.delete('mod_auth_cas');
      await PreferenceUtil.delete('user_name');
      CacheService.getInstance().clear();
    } catch (e) {
    }
    router.replaceUrl({ url: 'pages/Login' });
  }

  private checkUpdate(): void {
    ToastUtil.show('正在获取信息');
    VersionService.checkForUpdate().then((info) => {
      if (info !== null) {
        ToastUtil.show('发现新版本：' + info.version);
      } else {
        ToastUtil.show('当前已是最新版本');
      }
    }).catch(() => {
      ToastUtil.show('检查更新失败');
    });
  }

  // ==================== 弹窗 ====================

  @Builder
  pwdDialog() {
    Column() {
      Text(this.pwdTitle)
        .fontSize(16)
        .fontWeight(FontWeight.Bold)
        .fontColor('#182431')
      TextInput({ placeholder: '请输入', text: this.pwdInput })
        .width('100%')
        .height(42)
        .fontSize(15)
        .type(InputType.Password)
        .backgroundColor('#f7f7ff')
        .borderRadius(8)
        .padding({ left: 12, right: 12 })
        .margin({ top: 16 })
        .onChange((value: string) => {
          this.pwdInput = value;
        })
      Row() {
        Button('取消')
          .width(96)
          .height(36)
          .fontSize(14)
          .backgroundColor('#E5E8EA')
          .fontColor('#182431')
          .onClick(() => {
            this.showPwdDialog = false;
          })
        Button('保存')
          .width(96)
          .height(36)
          .fontSize(14)
          .backgroundColor('#3f5f90')
          .fontColor('#ffffff')
          .margin({ left: 12 })
          .onClick(() => {
            this.savePwd();
          })
      }
      .margin({ top: 18 })
    }
    .width('82%')
    .padding(20)
    .backgroundColor('#ffffff')
    .borderRadius(16)
  }

  @Builder
  accountDialog() {
    Column() {
      Text('电费账号设置')
        .fontSize(16)
        .fontWeight(FontWeight.Bold)
        .fontColor('#182431')
      Row() {
        Text('校区')
          .fontSize(14)
          .fontColor('#667085')
          .width(50)
        Text('北')
          .fontSize(15)
          .fontColor(this.campusInput === '北' ? '#3f5f90' : '#182431')
          .layoutWeight(1)
          .textAlign(TextAlign.Center)
          .padding(8)
          .backgroundColor(this.campusInput === '北' ? '#f7f7ff' : '#ffffff')
          .borderRadius(8)
          .onClick(() => {
            this.campusInput = '北';
          })
        Text('南')
          .fontSize(15)
          .fontColor(this.campusInput === '南' ? '#3f5f90' : '#182431')
          .layoutWeight(1)
          .textAlign(TextAlign.Center)
          .padding(8)
          .backgroundColor(this.campusInput === '南' ? '#f7f7ff' : '#ffffff')
          .borderRadius(8)
          .onClick(() => {
            this.campusInput = '南';
          })
      }
      .width('100%')
      .margin({ top: 12 })
      TextInput({ placeholder: '楼号，如 14', text: this.buildingInput })
        .width('100%')
        .height(42)
        .fontSize(15)
        .type(InputType.Number)
        .backgroundColor('#f7f7ff')
        .borderRadius(8)
        .padding({ left: 12, right: 12 })
        .margin({ top: 10 })
        .onChange((value: string) => {
          this.buildingInput = value;
        })
      TextInput({ placeholder: '房间号，如 301', text: this.roomInput })
        .width('100%')
        .height(42)
        .fontSize(15)
        .type(InputType.Number)
        .backgroundColor('#f7f7ff')
        .borderRadius(8)
        .padding({ left: 12, right: 12 })
        .margin({ top: 10 })
        .onChange((value: string) => {
          this.roomInput = value;
        })
      Row() {
        Button('取消')
          .width(96)
          .height(36)
          .fontSize(14)
          .backgroundColor('#E5E8EA')
          .fontColor('#182431')
          .onClick(() => {
            this.showAccountDialog = false;
          })
        Button('保存')
          .width(96)
          .height(36)
          .fontSize(14)
          .backgroundColor('#3f5f90')
          .fontColor('#ffffff')
          .margin({ left: 12 })
          .onClick(() => {
            this.saveAccount();
          })
      }
      .margin({ top: 18 })
    }
    .width('82%')
    .padding(20)
    .backgroundColor('#ffffff')
    .borderRadius(16)
  }

  @Builder
  colorDialog() {
    Column() {
      Text('主题颜色')
        .fontSize(16)
        .fontWeight(FontWeight.Bold)
        .fontColor('#182431')
      Grid() {
        ForEach(ACCENT_PRESETS, (color: string) => {
          GridItem() {
            Column() {
              Circle()
                .width(36)
                .height(36)
                .fill(color)
                .border({ width: this.accentColor === color ? 3 : 0, color: '#182431' })
              if (this.accentColor === color) {
                Text('✓')
                  .fontSize(12)
                  .fontColor('#3f5f90')
                  .margin({ top: 4 })
              }
            }
            .width('100%')
            .justifyContent(FlexAlign.Center)
            .onClick(() => {
              this.applyAccent(color);
            })
          }
        }, (color: string) => color)
      }
      .columnsTemplate('1fr 1fr 1fr')
      .columnsGap(10)
      .rowsGap(12)
      .height(180)
      .margin({ top: 14 })
      Button('取消')
        .width(120)
        .height(36)
        .fontSize(14)
        .backgroundColor('#E5E8EA')
        .fontColor('#182431')
        .margin({ top: 10 })
        .onClick(() => {
          this.showColorDialog = false;
        })
    }
    .width('82%')
    .padding(20)
    .backgroundColor('#ffffff')
    .borderRadius(16)
  }

  @Builder
  optionDialog(title: string, options: string[][], onPick: (v: string) => void) {
    Column() {
      Text(title)
        .fontSize(16)
        .fontWeight(FontWeight.Bold)
        .fontColor('#182431')
      Column() {
        ForEach(options, (opt: string[]) => {
          Row() {
            Text(opt[1])
              .fontSize(15)
              .fontColor('#182431')
            Blank()
            Text('›')
              .fontSize(16)
              .fontColor('#CCCCCC')
          }
          .width('100%')
          .height(46)
          .padding({ left: 16, right: 16 })
          .onClick(() => {
            onPick(opt[0]);
          })
        }, (opt: string[]) => opt[0])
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
  bgDialog() {
    Column() {
      Text('课表背景图')
        .fontSize(16)
        .fontWeight(FontWeight.Bold)
        .fontColor('#182431')
      Row() {
        Text('开启课表背景图')
          .fontSize(15)
          .fontColor('#182431')
          .layoutWeight(1)
        Toggle({ type: ToggleType.Switch, isOn: this.bgShow })
          .onChange((value: boolean) => {
            this.bgShow = value;
          })
      }
      .width('100%')
      .margin({ top: 12 })
      Button(this.bgPath.length > 0 ? '重新选择图片' : '选择图片')
        .width('100%')
        .height(40)
        .fontSize(14)
        .backgroundColor('#f7f7ff')
        .fontColor('#3f5f90')
        .margin({ top: 12 })
        .onClick(() => {
          this.selectBgImage();
        })
      if (this.bgPath.length > 0) {
        Text('已选择图片')
          .fontSize(12)
          .fontColor('#2e7d32')
          .margin({ top: 8 })
      }
      Row() {
        Button('取消')
          .width(96)
          .height(36)
          .fontSize(14)
          .backgroundColor('#E5E8EA')
          .fontColor('#182431')
          .onClick(() => {
            this.showBgDialog = false;
          })
        Button('保存')
          .width(96)
          .height(36)
          .fontSize(14)
          .backgroundColor('#3f5f90')
          .fontColor('#ffffff')
          .margin({ left: 12 })
          .onClick(() => {
            this.saveBg();
          })
      }
      .margin({ top: 16 })
    }
    .width('82%')
    .padding(20)
    .backgroundColor('#ffffff')
    .borderRadius(16)
  }

  build() {
    Stack() {
      Column() {
        Row() {
          Text('设置')
            .fontSize(20)
            .fontWeight(FontWeight.Bold)
            .fontColor('#182431')
        }
        .width('100%')
        .padding({ left: 20, right: 20, top: 14, bottom: 10 })
        .backgroundColor('#fefefe')

        Scroll() {
          Column() {
            List({ space: 12 }) {
              ForEach(SettingsItems.getSettingsItems(), (group: SettingsItemData[]) => {
                ListItemGroup() {
                  ForEach(group, (cell: SettingsItemData) => {
                    ListItem() {
                      this.settingCell(cell);
                    }
                    .height(48)
                    .onClick(() => {
                      this.MenuItemClick(cell);
                    })
                  }, (cell: SettingsItemData) => cell.id)
                }
                .width('90%')
                .margin({ left: '5%', right: '5%' })
                .divider({
                  strokeWidth: '1vp',
                  color: '#0d000000',
                  startMargin: '42vp',
                  endMargin: '24vp'
                })
                .backgroundColor('#f7f7ff')
                .borderRadius(16)
              }, (group: SettingsItemData[]) => JSON.stringify(group))
            }
            .width('100%')

            Column() {
              Text('').height(100)
            }
          }
        }
        .padding({ top: 6, bottom: 6 })
        .width('100%')
        .layoutWeight(1)
        .scrollBar(BarState.Off)
      }
      .width('100%')
      .height('100%')
      .backgroundColor('#fefefe')

      if (this.showPwdDialog) {
        Stack({ alignContent: Alignment.Center }) {
          Column().width('100%').height('100%').backgroundColor(0x66000000)
            .onClick(() => {
              this.showPwdDialog = false;
            })
          this.pwdDialog()
        }
        .width('100%')
        .height('100%')
      }
      if (this.showAccountDialog) {
        Stack({ alignContent: Alignment.Center }) {
          Column().width('100%').height('100%').backgroundColor(0x66000000)
            .onClick(() => {
              this.showAccountDialog = false;
            })
          this.accountDialog()
        }
        .width('100%')
        .height('100%')
      }
      if (this.showColorDialog) {
        Stack({ alignContent: Alignment.Center }) {
          Column().width('100%').height('100%').backgroundColor(0x66000000)
            .onClick(() => {
              this.showColorDialog = false;
            })
          this.colorDialog()
        }
        .width('100%')
        .height('100%')
      }
      if (this.showModeDialog) {
        Stack({ alignContent: Alignment.Center }) {
          Column().width('100%').height('100%').backgroundColor(0x66000000)
            .onClick(() => {
              this.showModeDialog = false;
            })
          this.optionDialog('深色模式', [
            ['system', '跟随系统'],
            ['light', '始终浅色'],
            ['dark', '始终深色']
          ], (v: string) => {
            this.applyMode(v);
          })
        }
        .width('100%')
        .height('100%')
      }
      if (this.showLanguageDialog) {
        Stack({ alignContent: Alignment.Center }) {
          Column().width('100%').height('100%').backgroundColor(0x66000000)
            .onClick(() => {
              this.showLanguageDialog = false;
            })
          this.optionDialog('语言Language', [
            ['system', '跟随系统'],
            ['zh', '简体中文'],
            ['en', 'English']
          ], (v: string) => {
            this.applyLanguage(v);
          })
        }
        .width('100%')
        .height('100%')
      }
      if (this.showBgDialog) {
        Stack({ alignContent: Alignment.Center }) {
          Column().width('100%').height('100%').backgroundColor(0x66000000)
            .onClick(() => {
              this.showBgDialog = false;
            })
          this.bgDialog()
        }
        .width('100%')
        .height('100%')
      }
    }
    .width('100%')
    .height('100%')
  }
}
