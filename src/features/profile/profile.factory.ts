
import { ChromeStorageAdapter } from '../../core/storage/chrome-storage.adapter';

import { ProfileRepositoryImpl } from './profile.repository.impl';
import { ProfileServiceImpl } from './profile.service.impl';

import type { ProfileService } from './profile.service';

export function createProfileService(): ProfileService {
    const storage = new ChromeStorageAdapter();

    const repository = new ProfileRepositoryImpl(storage);

    return new ProfileServiceImpl(repository);
}
