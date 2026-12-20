
import type { DocumentFileStorage } from './document-file-storage';

const DATABASE_NAME = 'job-autofill-db';
const DATABASE_VERSION = 1;
const DOCUMENT_STORE = 'documents';

interface StoredDocument {
    id: string;
    file: Blob;
}

export class IndexedDbAdapter implements DocumentFileStorage {
    constructor(
        private readonly databaseName: string = DATABASE_NAME,
    ) { }
    private databasePromise: Promise<IDBDatabase> | null = null;

    private getDatabase(): Promise<IDBDatabase> {
        if (this.databasePromise) {
            return this.databasePromise;
        }

        this.databasePromise = new Promise((resolve, reject) => {
            const request = indexedDB.open(
                this.databaseName,
                DATABASE_VERSION
            );

            request.onupgradeneeded = () => {
                const database = request.result;

                if (!database.objectStoreNames.contains(DOCUMENT_STORE)) {
                    database.createObjectStore(DOCUMENT_STORE, {
                        keyPath: 'id',
                    });
                }
            };

            request.onsuccess = () => {
                const database = request.result;

                database.onversionchange = () => {
                    database.close();
                    this.databasePromise = null;
                };

                resolve(database);
            };

            request.onerror = () => {
                this.databasePromise = null;
                reject(
                    request.error ??
                    new Error('Unable to open IndexedDB.')
                );
            };

            request.onblocked = () => {
                this.databasePromise = null;
                reject(
                    new Error('IndexedDB upgrade is blocked by another connection.')
                );
            };
        });

        return this.databasePromise;
    }

    async save(id: string, file: Blob): Promise<void> {
        const database = await this.getDatabase();

        return new Promise((resolve, reject) => {
            const transaction = database.transaction(
                DOCUMENT_STORE,
                'readwrite'
            );

            transaction.objectStore(DOCUMENT_STORE).put({
                id,
                file,
            } satisfies StoredDocument);

            transaction.oncomplete = () => resolve();

            transaction.onerror = () => {
                reject(
                    transaction.error ??
                    new Error('Unable to save document.')
                );
            };

            transaction.onabort = () => {
                reject(
                    transaction.error ??
                    new Error('Document save transaction was aborted.')
                );
            };
        });
    }

    async get(id: string): Promise<Blob | null> {
        const database = await this.getDatabase();

        return new Promise((resolve, reject) => {
            const transaction = database.transaction(
                DOCUMENT_STORE,
                'readonly'
            );

            const request = transaction
                .objectStore(DOCUMENT_STORE)
                .get(id) as IDBRequest<StoredDocument | undefined>;

            request.onsuccess = () => {
                resolve(request.result?.file ?? null);
            };

            request.onerror = () => {
                reject(
                    request.error ??
                    new Error('Unable to retrieve document.')
                );
            };
        });
    }

    async delete(id: string): Promise<void> {
        const database = await this.getDatabase();

        return new Promise((resolve, reject) => {
            const transaction = database.transaction(
                DOCUMENT_STORE,
                'readwrite'
            );

            transaction.objectStore(DOCUMENT_STORE).delete(id);

            transaction.oncomplete = () => resolve();

            transaction.onerror = () => {
                reject(
                    transaction.error ??
                    new Error('Unable to delete document.')
                );
            };

            transaction.onabort = () => {
                reject(
                    transaction.error ??
                    new Error('Document deletion transaction was aborted.')
                );
            };
        });
    }
}
