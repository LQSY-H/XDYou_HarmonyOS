export default class SettingsItemData {
    id: string = '';
    img: Resource = { "id": 16777353, "type": 20000, params: [], "bundleName": "com.lqsy.xdyou", "moduleName": "entry" };
    imgcolor: string = '#000000';
    title: ResourceStr = '';
    subtitle: ResourceStr = '';
    constructor(id: string, img: Resource, imgcolor: string, title: ResourceStr, subtitle: ResourceStr) {
        this.id = id;
        this.img = img;
        this.imgcolor = imgcolor;
        this.title = title;
        this.subtitle = subtitle;
    }
}
