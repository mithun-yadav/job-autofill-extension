
import { registerMessageHandlers } from '../src/core/messaging/message.handler';

export default defineBackground(() => {
  registerMessageHandlers();

  console.log('Job Autofill background service initialized');
});
