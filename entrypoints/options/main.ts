import 'zone.js';
import './style.css';

import { bootstrapApplication } from '@angular/platform-browser';
import { OptionsDashboardComponent } from '../../src/app/components/options-dashboard.component';

bootstrapApplication(OptionsDashboardComponent).catch((error: unknown) => {
    console.error('Options page bootstrap failed:', error);
});