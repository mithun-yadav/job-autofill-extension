
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { StorageAdapter } from '../../core/storage/storage.adapter';
import type { UserProfile } from '../../core/models/profile.types';

import { ProfileRepositoryImpl } from './profile.repository.impl';

describe('ProfileRepositoryImpl', () => {
    let repository: ProfileRepositoryImpl;
    let storage: StorageAdapter;

    let storedProfile: UserProfile;

    beforeEach(() => {
        storedProfile = {
            id: 'profile-1',

            personal: {
                firstName: 'Mithun',
                lastName: 'Yadav',
                fullName: 'Mithun Yadav',
                email: 'mithun@example.com',
                phone: '9876543210',
                location: 'Kolkata',
                address: '',
            },

            links: {
                linkedin: 'https://linkedin.com/in/mithun',
                github: 'https://github.com/mithun',
                portfolio: '',
                personalWebsite: '',
            },

            workExperience: [],
            education: [],

            createdAt: '2026-12-20T10:00:00.000Z',
            updatedAt: '2026-12-20T10:00:00.000Z',
            schemaVersion: 1,
        };

        storage = {
            get: vi.fn(),
            set: vi.fn(),
            remove: vi.fn(),
        };

        repository = new ProfileRepositoryImpl(storage);
    });

    it('should retrieve the existing profile', async () => {
        vi.mocked(storage.get).mockResolvedValue(storedProfile);

        const result = await repository.getProfile();

        expect(storage.get).toHaveBeenCalledWith('user-profile');
        expect(result).toEqual(storedProfile);
    });

    it('should return null when no profile exists', async () => {
        vi.mocked(storage.get).mockResolvedValue(null);

        const result = await repository.getProfile();

        expect(result).toBeNull();
    });

    it('should save a profile', async () => {
        await repository.saveProfile(storedProfile);

        expect(storage.set).toHaveBeenCalledWith(
            'user-profile',
            storedProfile,
        );
    });

    it('should update nested personal information without losing other data', async () => {
        vi.mocked(storage.get).mockResolvedValue(storedProfile);

        const result = await repository.updateProfile({
            personal: {
                email: 'new@example.com',
            },
        });

        expect(result.personal.email).toBe('new@example.com');
        expect(result.personal.firstName).toBe('Mithun');
        expect(result.personal.lastName).toBe('Yadav');

        expect(result.links).toEqual(storedProfile.links);
        expect(result.workExperience).toEqual([]);
        expect(result.education).toEqual([]);

        expect(result.updatedAt).not.toBe(storedProfile.updatedAt);

        expect(storage.set).toHaveBeenCalledWith(
            'user-profile',
            result,
        );
    });

    it('should update professional links without losing other links', async () => {
        vi.mocked(storage.get).mockResolvedValue(storedProfile);

        const result = await repository.updateProfile({
            links: {
                portfolio: 'https://example.com',
            },
        });

        expect(result.links.portfolio).toBe('https://example.com');
        expect(result.links.github).toBe(storedProfile.links.github);
        expect(result.links.linkedin).toBe(storedProfile.links.linkedin);
    });

    it('should throw an error when updating a missing profile', async () => {
        vi.mocked(storage.get).mockResolvedValue(null);

        await expect(
            repository.updateProfile({
                personal: {
                    email: 'new@example.com',
                },
            }),
        ).rejects.toThrow(
            'Cannot update profile: profile does not exist',
        );

        expect(storage.set).not.toHaveBeenCalled();
    });

    it('should delete the profile', async () => {
        await repository.deleteProfile();

        expect(storage.remove).toHaveBeenCalledWith('user-profile');
    });
});
