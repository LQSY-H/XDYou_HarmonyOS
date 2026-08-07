import { common } from '@kit.AbilityKit';
import Home from './Home';
import Toolbox from './Toolbox';
import Settings from './Settings';
import RuisiForum from './RuisiForum';
import Pig from './Pig';
import { PreferenceUtil } from '../common/database/PreferenceUtil';

class TabEntry {
  title: string = '';
  icon: Resource = $r('app.media.home');
  selectedIcon: Resource = $r('app.media.activeHome');

  constructor(title: string, icon: Resource, selectedIcon: Resource) {
    this.title = title;
    this.icon = icon;
    this.selectedIcon = selectedIcon;
  }
}

/**
 * 主界面：底部三个 Tab —— 首页 / 工具箱 / 设置。
 */
@Entry
@Component
struct MainTabs {
  @State currentIndex: number = 0;
  // 是否在底部展示睿思论坛（默认开启，可在设置页关闭）
  @StorageLink('show_ruisi_tab') @Watch('onRuisiTabChange') showRuisiTab: boolean = true;
  private prevShowRuisi: boolean = true;
  private tabs: TabEntry[] = [
    new TabEntry('校园信息', $r('app.media.home'), $r('app.media.activeHome')),
    new TabEntry('睿思论坛', $r('app.media.forum'), $r('app.media.activeForum')),
    new TabEntry('其他功能', $r('app.media.toolbox'), $r('app.media.activeToolbox')),
    new TabEntry('猪图鉴赏', $r('app.media.pig'), $r('app.media.activePig')),
    new TabEntry('设置', $r('app.media.mine'), $r('app.media.activeMine'))
  ];

  aboutToAppear(): void {
    AppStorage.setOrCreate('show_ruisi_tab', PreferenceUtil.getBool('show_ruisi_tab', true));
    this.prevShowRuisi = this.showRuisiTab;
  }

  // 睿思论坛开关变化时，把当前索引映射到新 tab 布局中的正确位置：
  // 有论坛 [校园0, 睿思1, 其他2, 猪图3, 设置4]
  // 无论坛 [校园0, 其他1, 猪图2, 设置3]
  onRuisiTabChange(): void {
    const nowShow: boolean = this.showRuisiTab;
    if (nowShow && !this.prevShowRuisi) {
      // 从“无”到“有”：睿思插入到索引1，其后索引 +1
      if (this.currentIndex >= 1) {
        this.currentIndex += 1;
      }
    } else if (!nowShow && this.prevShowRuisi) {
      // 从“有”到“无”：睿思移除，其后索引 -1
      if (this.currentIndex > 1) {
        this.currentIndex -= 1;
      }
    }
    this.prevShowRuisi = nowShow;
  }

  onBackPress(): boolean {
    const ctx = this.getUIContext().getHostContext() as common.UIAbilityContext;
    if (ctx) {
      ctx.terminateSelf();
    }
    return true;
  }

  @Builder
  tabBuilder(item: TabEntry, index: number) {
    Column() {
      Image(this.currentIndex === index ? item.selectedIcon : item.icon)
        .width(24)
        .height(24)
        .objectFit(ImageFit.Contain)
      Text(item.title)
        .fontSize(11)
        .fontColor(this.currentIndex === index ? '#3f5f90' : '#6B6B6B')
        .fontWeight(this.currentIndex === index ? FontWeight.Medium : FontWeight.Normal)
        .margin({ top: 4 })
    }
    .justifyContent(FlexAlign.Center)
    .width('100%')
    .height('100%')
  }

  build() {
    Tabs({ barPosition: BarPosition.End, index: this.currentIndex }) {
      TabContent() {
        Home()
      }
      .tabBar(this.tabBuilder(this.tabs[0], 0))

      if (this.showRuisiTab) {
        TabContent() {
          RuisiForum()
        }
        .tabBar(this.tabBuilder(this.tabs[1], 1))
      }

      TabContent() {
        Toolbox()
      }
      .tabBar(this.tabBuilder(this.tabs[2], this.showRuisiTab ? 2 : 1))

      TabContent() {
        Pig()
      }
      .tabBar(this.tabBuilder(this.tabs[3], this.showRuisiTab ? 3 : 2))

      TabContent() {
        Settings()
      }
      .tabBar(this.tabBuilder(this.tabs[4], this.showRuisiTab ? 4 : 3))
    }
    .width('100%')
    .height('100%')
    .barMode(BarMode.Fixed)
    .barHeight(58)
    .backgroundColor('#ffffff')
    .onChange((index: number) => {
      this.currentIndex = index;
    })
  }
}
