
import type { StorageAdapter } from '../../core/storage/storage.adapter';

import type { AnswerBankData } from './answer-bank.types';
import type { AnswerBankRepository } from './answer-bank.repository';

const ANSWER_BANK_STORAGE_KEY = 'answerBank';

export class AnswerBankRepositoryImpl implements AnswerBankRepository {
    constructor(
        private readonly storage: StorageAdapter,
    ) { }

    async get(): Promise<AnswerBankData | null> {
        return this.storage.get<AnswerBankData>(
            ANSWER_BANK_STORAGE_KEY,
        );
    }

    async save(data: AnswerBankData): Promise<void> {
        await this.storage.set(
            ANSWER_BANK_STORAGE_KEY,
            data,
        );
    }
}
