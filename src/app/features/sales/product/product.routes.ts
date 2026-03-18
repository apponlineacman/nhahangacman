import { Routes } from '@angular/router';
import { ProductDataComponent } from './product-data/product-data.component';
import { authGuard } from 'app/core/guards/auth.guard';

export const productRoutes: Routes = [
    {
        path: '',
        component: ProductDataComponent,
    },
];
