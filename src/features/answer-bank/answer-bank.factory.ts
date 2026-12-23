
import { ChromeStorageAdapter } from '../../core/storage/chrome-storage.adapter';

import { AnswerBankRepositoryImpl } from './answer-bank.repository.impl';
import { AnswerBankServiceImpl } from './answer-bank.service.impl';

import type { AnswerBankService } from './answer-bank.service';

export function createAnswerBankService(): AnswerBankService {
    const storage = new ChromeStorageAdapter();

    const repository = new AnswerBankRepositoryImpl(storage);

    return new AnswerBankServiceImpl(repository);
}
