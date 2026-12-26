import { registerMessageHandlers } from '../src/core/messaging/message.handler';
import { registerProfileMessageHandlers } from '../src/features/profile/profile-message.handler';
import { registerAnswerBankMessageHandlers } from '../src/features/answer-bank/answer-bank-message.handler';
import { registerAutofillContextMessageHandler } from '../src/features/autofill/autofill-context.message.handler';

export default defineBackground(() => {
  registerMessageHandlers();
  registerProfileMessageHandlers();
  registerAnswerBankMessageHandlers();
  registerAutofillContextMessageHandler();

  console.log('Job Autofill background service initialized');
});