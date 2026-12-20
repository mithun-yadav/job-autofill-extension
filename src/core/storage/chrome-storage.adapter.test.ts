
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ChromeStorageAdapter } from './chrome-storage.adapter';

const chromeStorageMock = {
    get: vi.fn(),
    set: vi.fn(),
    remove: vi.fn(),
};

describe('ChromeStorageAdapter', () => {
    let storage: ChromeStorageAdapter;

    beforeEach(() => {
        vi.clearAllMocks();

        vi.stubGlobal('chrome', {
            storage: {
                local: chromeStorageMock,
            },
        });

        storage = new ChromeStorageAdapter();
    });

    it('should retrieve an existing value', async () => {
        const profile = {
            firstName: 'John',
            email: 'john@example.com',
        };

        chromeStorageMock.get.mockResolvedValue({
            'user-profile': profile,
        });

        const result = await storage.get<typeof profile>('user-profile');

        expect(chromeStorageMock.get).toHaveBeenCalledWith('user-profile');
        expect(result).toEqual(profile);
    });

    it('should return null when a key does not exist', async () => {
        chromeStorageMock.get.mockResolvedValue({});

        const result = await storage.get('user-profile');

        expect(result).toBeNull();
    });

    it('should save a value', async () => {
        const profile = {
            firstName: 'John',
            email: 'john@example.com',
        };

        chromeStorageMock.set.mockResolvedValue(undefined);

        await storage.set('user-profile', profile);

        expect(chromeStorageMock.set).toHaveBeenCalledWith({
            'user-profile': profile,
        });
    });

    it('should remove a stored value', async () => {
        chromeStorageMock.remove.mockResolvedValue(undefined);

        await storage.remove('user-profile');

        expect(chromeStorageMock.remove).toHaveBeenCalledWith(
            'user-profile',
        );
    });

    it('should propagate storage errors', async () => {
        chromeStorageMock.get.mockRejectedValue(
            new Error('Storage unavailable'),
        );

        await expect(
            storage.get('user-profile'),
        ).rejects.toThrow('Storage unavailable');
    });
});
