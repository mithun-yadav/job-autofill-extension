
import { registerContentMessageHandlers } from '../src/core/messaging/content-message.handler';

export default defineContentScript({
  matches: ['<all_urls>'],

  main() {
    registerContentMessageHandlers();

    console.log('[Job Autofill] Content script initialized', {
      url: window.location.href,
    });
  },
});
