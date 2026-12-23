
import type { AnswerBankData } from './answer-bank.types';

export interface AnswerBankRepository {
    get(): Promise<AnswerBankData | null>;

    save(data: AnswerBankData): Promise<void>;
}
