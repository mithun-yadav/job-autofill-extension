import { ChromeStorageAdapter } from '../../core/storage/chrome-storage.adapter';

import { DocumentRepositoryImpl } from './document.repository.impl';
import { DocumentServiceImpl } from './document.service.impl';
import { IndexedDbAdapter } from './storage/indexed-db.adapter';

import type { DocumentService } from './document.service';

export function createDocumentService(): DocumentService {
    const metadataStorage = new ChromeStorageAdapter();

    const fileStorage = new IndexedDbAdapter();

    const documentRepository = new DocumentRepositoryImpl(
        metadataStorage,
        fileStorage,
    );

    return new DocumentServiceImpl(documentRepository);
}