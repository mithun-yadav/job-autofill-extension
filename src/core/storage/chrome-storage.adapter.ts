
import type { StorageAdapter } from './storage.adapter';

export class ChromeStorageAdapter implements StorageAdapter {
    async get<T>(key: string): Promise<T | null> {
        const result = await chrome.storage.local.get(key);

        if (!Object.prototype.hasOwnProperty.call(result, key)) {
            return null;
        }

        return result[key] as T;
    }

    async set<T>(key: string, value: T): Promise<void> {
        await chrome.storage.local.set({
            [key]: value,
        });
    }

    async remove(key: string): Promise<void> {
        await chrome.storage.local.remove(key);
    }
}
