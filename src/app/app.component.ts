
import { Component, signal } from '@angular/core';
import { sendMessage } from '../core/messaging/message.service';

@Component({
  selector: 'app-root',
  standalone: true,
  template: `
        <main class="popup">
            <h1>Job Autofill</h1>
            <p>Your job application assistant.</p>

            <button
                type="button"
                [disabled]="loading()"
                (click)="startAutofill()"
            >
                {{ loading() ? 'Starting...' : 'Start Autofill' }}
            </button>

            @if (result()) {
                <p class="result">{{ result() }}</p>
            }
        </main>
    `,
  styles: `
        .popup {
            width: 360px;
            min-height: 200px;
            padding: 24px;
            font-family: Arial, sans-serif;
        }

        h1 {
            margin: 0 0 8px;
            font-size: 22px;
        }

        p {
            color: #666;
        }

        button {
            padding: 10px 16px;
            border: 0;
            border-radius: 6px;
            background: #2563eb;
            color: white;
            cursor: pointer;
        }

        button:disabled {
            opacity: 0.6;
            cursor: not-allowed;
        }

        .result {
            margin-top: 16px;
            font-size: 13px;
        }
    `,
})
export class AppComponent {
  loading = signal(false);
  result = signal('');

  async startAutofill(): Promise<void> {
    this.loading.set(true);
    this.result.set('');

    try {
      const response = await sendMessage('START_AUTOFILL', undefined);

      if (!response.success) {
        this.result.set(response.error);
        return;
      }

      this.result.set(
        `Filled: ${response.data.filledFields}, Skipped: ${response.data.skippedFields}`,
      );
    } catch {
      this.result.set('Unable to communicate with the extension.');
    } finally {
      this.loading.set(false);
    }
  }
}
