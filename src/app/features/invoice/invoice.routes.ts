import { Routes } from '@angular/router';
import { InvoiceDataComponent } from './invoice-data/invoice-data.component';
import { InvoiceCreateComponent } from './invoice-create/invoice-create.component';
import { InvoiceEditComponent } from './invoice-edit/invoice-edit.component';
import { InvoiceDetailComponent } from './invoice-detail/invoice-detail.component';

export const invoiceRoutes: Routes = [
    {
        path: '',
        component: InvoiceDataComponent,
    },
    {
        path: 'create',
        component: InvoiceCreateComponent,
      
    },
    {
        path: 'edit/:id',
        component: InvoiceEditComponent,
    },
    {
        path: 'detail/:id',
        component: InvoiceDetailComponent,
    },
];
