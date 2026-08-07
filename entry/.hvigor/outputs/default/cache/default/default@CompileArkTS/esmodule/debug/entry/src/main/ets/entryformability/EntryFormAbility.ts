import type Want from "@ohos:app.ability.Want";
import FormExtensionAbility from "@ohos:app.form.FormExtensionAbility";
import formInfo from "@ohos:app.form.formInfo";
import formProvider from "@ohos:app.form.formProvider";
import hilog from "@ohos:hilog";
import fileIo from "@ohos:file.fs";
import util from "@ohos:util";
import { readClassCache, readSemesterInfo, buildFormData, createFormBinding } from "@normalized:N&&&entry/src/main/ets/widgets/ClassFormData&";
import type { FormDataClass } from "@normalized:N&&&entry/src/main/ets/widgets/ClassFormData&";
const TAG: string = 'EntryFormAbility';
const DOMAIN: number = 0xFF00;
// 每半小时主动更新一次（系统最小周期为 30 分钟）
const REFRESH_MINUTES: number = 30;
function scheduleNextRefresh(formId: string): void {
    formProvider.setFormNextRefreshTime(formId, REFRESH_MINUTES)
        .then(() => {
        hilog.info(DOMAIN, TAG, 'setFormNextRefreshTime ok: ' + formId);
    })
        .catch((err: Error) => {
        hilog.error(DOMAIN, TAG, 'setFormNextRefreshTime failed: ' + formId + ' ' + JSON.stringify(err));
    });
}
// 把 formId 保存到共享文件，供主应用主动刷新所有卡片
function persistFormIds(filesDir: string, formId: string, remove: boolean): void {
    try {
        const path: string = filesDir + '/form_ids.json';
        let ids: string[] = [];
        try {
            const file: fileIo.File = fileIo.openSync(path, fileIo.OpenMode.READ_ONLY);
            const stat: fileIo.Stat = fileIo.statSync(path);
            const buf: ArrayBuffer = new ArrayBuffer(stat.size);
            fileIo.readSync(file.fd, buf);
            fileIo.closeSync(file);
            const decoder: util.TextDecoder = util.TextDecoder.create('utf-8');
            const text: string = decoder.decodeToString(new Uint8Array(buf));
            if (text.length > 0) {
                ids = JSON.parse(text) as string[];
            }
        }
        catch (e) {
        }
        const idx: number = ids.indexOf(formId);
        if (remove) {
            if (idx >= 0) {
                ids.splice(idx, 1);
            }
        }
        else {
            if (idx < 0) {
                ids.push(formId);
            }
        }
        const out: string = JSON.stringify(ids);
        const encoder: util.TextEncoder = util.TextEncoder.create();
        const encoded: Uint8Array = encoder.encodeInto(out);
        const f: fileIo.File = fileIo.openSync(path, fileIo.OpenMode.CREATE | fileIo.OpenMode.TRUNC | fileIo.OpenMode.WRITE_ONLY);
        fileIo.writeSync(f.fd, encoded.buffer);
        fileIo.closeSync(f);
    }
    catch (e) {
    }
}
export default class EntryFormAbility extends FormExtensionAbility {
    onAddForm(want: Want) {
        const formId: string = want.parameters?.['ohos.extra.param.key.form_identity'] as string || '';
        const filesDir: string = this.context.filesDir;
        hilog.info(DOMAIN, TAG, 'onAddForm: ' + formId);
        const semInfo: Record<string, string> = readSemesterInfo(filesDir);
        const cache: string | null = readClassCache(filesDir, semInfo['code'] ?? '');
        const data: FormDataClass = buildFormData(cache, filesDir);
        if (formId.length > 0) {
            persistFormIds(filesDir, formId, false);
            scheduleNextRefresh(formId);
        }
        return createFormBinding(data);
    }
    onUpdateForm(formId: string): void {
        hilog.info(DOMAIN, TAG, 'onUpdateForm: ' + formId);
        const filesDir: string = this.context.filesDir;
        const semInfo: Record<string, string> = readSemesterInfo(filesDir);
        const cache: string | null = readClassCache(filesDir, semInfo['code'] ?? '');
        const data: FormDataClass = buildFormData(cache, filesDir);
        formProvider.updateForm(formId, createFormBinding(data))
            .then(() => {
            scheduleNextRefresh(formId);
        })
            .catch((err: Error) => {
            hilog.error(DOMAIN, TAG, 'updateForm failed: ' + JSON.stringify(err));
        });
    }
    onFormEvent(formId: string, message: string): void {
        hilog.info(DOMAIN, TAG, 'onFormEvent: ' + formId + ' msg=' + message);
        // 卡片交互：点击后立即刷新
        const filesDir: string = this.context.filesDir;
        const semInfo: Record<string, string> = readSemesterInfo(filesDir);
        const cache: string | null = readClassCache(filesDir, semInfo['code'] ?? '');
        const data: FormDataClass = buildFormData(cache, filesDir);
        formProvider.updateForm(formId, createFormBinding(data))
            .then(() => {
            scheduleNextRefresh(formId);
        })
            .catch((err: Error) => {
            hilog.error(DOMAIN, TAG, 'formEvent update failed: ' + JSON.stringify(err));
        });
    }
    onRemoveForm(formId: string): void {
        persistFormIds(this.context.filesDir, formId, true);
    }
    onAcquireFormState(want: Want): formInfo.FormState {
        return formInfo.FormState.READY;
    }
}
