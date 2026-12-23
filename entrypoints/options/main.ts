
import 'zone.js';
import './style.css';

import { bootstrapApplication } from '@angular/platform-browser';
import { DocumentManagementComponent } from '../../src/features/documents/components/document-management.component';

bootstrapApplication(DocumentManagementComponent).catch((error: unknown) => {
    console.error('Options page bootstrap failed:', error);
});
