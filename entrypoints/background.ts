import { registerMessageHandlers } from '../src/core/messaging/message.handler';
import { registerProfileMessageHandlers } from '../src/features/profile/profile-message.handler';

export default defineBackground(() => {
  registerMessageHandlers();
  registerProfileMessageHandlers();

  console.log('Job Autofill background service initialized');
});