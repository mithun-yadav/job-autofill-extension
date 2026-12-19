import 'zone.js';
import './style.css';

import { bootstrapApplication } from '@angular/platform-browser';
import { AppComponent } from '../../src/app/app.component';

bootstrapApplication(AppComponent).catch((error: unknown) => {
  console.error('Angular bootstrap failed:', error);
});