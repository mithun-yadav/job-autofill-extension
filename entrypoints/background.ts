import { registerMessageHandlers } from '../src/core/messaging/message.handler';
import { registerProfileMessageHandlers } from '../src/features/profile/profile-message.handler';
import { registerAnswerBankMessageHandlers } from '../src/features/answer-bank/answer-bank-message.handler';

export default defineBackground(() => {
  registerMessageHandlers();
  registerProfileMessageHandlers();
  registerAnswerBankMessageHandlers();

  console.log('Job Autofill background service initialized');
});