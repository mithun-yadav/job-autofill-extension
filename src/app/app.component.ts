import { Component } from '@angular/core';

@Component({
    selector: 'app-root',
    standalone: true,
    template: `
    <main class="popup">
      <h1>Job Autofill</h1>
      <p>Your job application assistant.</p>

      <button type="button">
        Start Autofill
      </button>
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
  `,
})
export class AppComponent { }