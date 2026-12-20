
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { UserProfile } from '../../core/models/profile.types';
import type { ProfileRepository } from './profile.repository';
import type { CreateProfileInput } from './profile.service';

import { ProfileServiceImpl } from './profile.service.impl';

describe('ProfileServiceImpl', () => {
    let service: ProfileServiceImpl;
    let repository: ProfileRepository;

    let profileInput: CreateProfileInput;
    let existingProfile: UserProfile;

    beforeEach(() => {
        profileInput = {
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
                linkedin: '',
                github: '',
                portfolio: '',
                personalWebsite: '',
            },
            workExperience: [],
            education: [],
        };

        existingProfile = {
            id: 'profile-1',
            ...profileInput,
            createdAt: '2026-12-20T10:00:00.000Z',
            updatedAt: '2026-12-20T10:00:00.000Z',
            schemaVersion: 1,
        };

        repository = {
            getProfile: vi.fn(),
            saveProfile: vi.fn(),
            updateProfile: vi.fn(),
            deleteProfile: vi.fn(),
        };

        service = new ProfileServiceImpl(repository);
    });

    it('should create a profile with generated metadata', async () => {
        vi.mocked(repository.getProfile).mockResolvedValue(null);

        const result = await service.createProfile(profileInput);

        expect(result.id).toBeTruthy();
        expect(result.createdAt).toBeTruthy();
        expect(result.updatedAt).toBe(result.createdAt);
        expect(result.schemaVersion).toBe(1);

        expect(repository.saveProfile).toHaveBeenCalledWith(result);
    });

    it('should reject creation when a profile already exists', async () => {
        vi.mocked(repository.getProfile).mockResolvedValue(existingProfile);

        await expect(
            service.createProfile(profileInput),
        ).rejects.toThrow('A user profile already exists');

        expect(repository.saveProfile).not.toHaveBeenCalled();
    });

    it('should reject an empty first name', async () => {
        vi.mocked(repository.getProfile).mockResolvedValue(null);

        const invalidInput = {
            ...profileInput,
            personal: {
                ...profileInput.personal,
                firstName: '   ',
            },
        };

        await expect(
            service.createProfile(invalidInput),
        ).rejects.toThrow('First name is required');

        expect(repository.saveProfile).not.toHaveBeenCalled();
    });

    it('should reject an empty last name', async () => {
        vi.mocked(repository.getProfile).mockResolvedValue(null);

        const invalidInput = {
            ...profileInput,
            personal: {
                ...profileInput.personal,
                lastName: '',
            },
        };

        await expect(
            service.createProfile(invalidInput),
        ).rejects.toThrow('Last name is required');
    });

    it('should reject an empty or invalid email', async () => {
        vi.mocked(repository.getProfile).mockResolvedValue(null);

        const invalidInput = {
            ...profileInput,
            personal: {
                ...profileInput.personal,
                email: 'invalid-email',
            },
        };

        await expect(
            service.createProfile(invalidInput),
        ).rejects.toThrow('Invalid email address');
    });

    it('should retrieve the profile through the repository', async () => {
        vi.mocked(repository.getProfile).mockResolvedValue(existingProfile);

        const result = await service.getProfile();

        expect(result).toEqual(existingProfile);
        expect(repository.getProfile).toHaveBeenCalledOnce();
    });

    it('should delegate profile updates and deletion', async () => {
        vi.mocked(repository.updateProfile).mockResolvedValue(existingProfile);
        vi.mocked(repository.deleteProfile).mockResolvedValue(undefined);

        const updates = {
            personal: {
                email: 'new@example.com',
            },
        };

        const result = await service.updateProfile(updates);

        expect(result).toEqual(existingProfile);
        expect(repository.updateProfile).toHaveBeenCalledWith(updates);

        await service.deleteProfile();

        expect(repository.deleteProfile).toHaveBeenCalledOnce();
    });
});
