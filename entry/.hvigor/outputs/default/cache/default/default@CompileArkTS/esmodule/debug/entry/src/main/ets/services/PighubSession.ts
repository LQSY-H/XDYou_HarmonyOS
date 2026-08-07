import http from "@ohos:net.http";
import type { BusinessError } from "@ohos:base";
export class PigHubImage {
    id: number = 0;
    imageUrl: string = '';
    title: string = '';
    viewCount: number = 0;
    get url(): string {
        return 'https://www.pighub.top/' + this.imageUrl;
    }
}
/**
 * PigHub 图床数据服务（https://www.pighub.top）。
 */
export class PighubSession {
    private static instance: PighubSession;
    private readonly BASE: string = 'https://www.pighub.top';
    static getInstance(): PighubSession {
        if (!PighubSession.instance) {
            PighubSession.instance = new PighubSession();
        }
        return PighubSession.instance;
    }
    async getPigImages(): Promise<PigHubImage[]> {
        return new Promise<PigHubImage[]>((resolve, reject) => {
            const req = http.createHttp();
            req.request(this.BASE + '/api/images?sort=0', {
                method: http.RequestMethod.GET,
                header: { 'User-Agent': 'Mozilla/5.0 (HarmonyOS) XDYou/1.0' },
                expectDataType: http.HttpDataType.STRING,
                readTimeout: 20000,
                connectTimeout: 15000
            }, (err: BusinessError, data: http.HttpResponse) => {
                if (err) {
                    req.destroy();
                    reject(new Error('HTTP ' + err.code + ': ' + err.message));
                    return;
                }
                req.destroy();
                try {
                    const body: string = typeof data.result === 'string' ? data.result : '';
                    const obj: Record<string, Object> = JSON.parse(body) as Record<string, Object>;
                    const list: Object[] = (obj['data'] as Object[]) || [];
                    const out: PigHubImage[] = [];
                    for (const item of list) {
                        const r: Record<string, Object> = item as Record<string, Object>;
                        const img: PigHubImage = new PigHubImage();
                        img.id = Number(r['id'] ?? 0);
                        img.imageUrl = String(r['image_url'] ?? '');
                        img.title = String(r['title'] ?? '');
                        img.viewCount = Number(r['view_count'] ?? 0);
                        if (img.imageUrl.length > 0) {
                            out.push(img);
                        }
                    }
                    resolve(out);
                }
                catch (e) {
                    reject(new Error('解析失败'));
                }
            });
        });
    }
}
