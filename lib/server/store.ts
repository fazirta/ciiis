import { localStore } from "./store-local";
import { r2 } from "./store-r2";

export type StoredFile = { key: string; size: number; modifiedAt: number };
export type UploadTarget = { url: string; headers: Record<string, string> };
export type ObjectStore = {
  put: (key: string, body: string, type: string) => Promise<void>;
  read: (key: string) => Promise<string | null>;
  list: (prefix: string) => Promise<StoredFile[]>;
  remove: (keys: readonly string[]) => Promise<void>;
  uploadUrl: (key: string, type: string, size: number) => Promise<UploadTarget>;
  downloadUrl: (key: string) => Promise<string>;
};

const { R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET, SIGNING_SECRET, VERCEL } =
  process.env;
const canSign = SIGNING_SECRET || !VERCEL;

export const store: ObjectStore | null =
  R2_ACCOUNT_ID && R2_ACCESS_KEY_ID && R2_SECRET_ACCESS_KEY && R2_BUCKET && canSign
    ? r2({
        accountId: R2_ACCOUNT_ID,
        bucket: R2_BUCKET,
        accessKeyId: R2_ACCESS_KEY_ID,
        secretAccessKey: R2_SECRET_ACCESS_KEY,
      })
    : VERCEL
      ? null
      : localStore;
