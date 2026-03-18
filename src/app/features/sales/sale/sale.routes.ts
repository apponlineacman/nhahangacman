import { Routes } from '@angular/router';
import { OrderDataComponent } from './order-data/order-data.component';
import { OrderCreateComponent } from './order-create/order-create.component';
import { OrderDetailComponent } from './order-detail/order-detail.component';
import { ReportSaleComponent } from './report/report-sale/report-sale.component';
import { authorizeGuard } from 'app/core/guards/authorize.guard';
import { OrderDetailProductPopupComponent } from './order-detail/mobile/order-detail-product-popup/order-detail-product-popup.component';
import { authGuard } from 'app/core/guards/auth.guard';


export const saleRoutes: Routes = [
    {
        path: '',
        canActivate: [authGuard,authorizeGuard],
        component: OrderDataComponent,
    },
    {
        path: 'create',
        canActivate: [authGuard,authorizeGuard],
        component: OrderCreateComponent,
        children: [
            {
                path: '',
                loadChildren: () =>
                    import('./order-create/mobile/sale-create-mobile.routes').then(m => m.saleCreateMobileRoutes)
            }
        ]
    },
    {
        path: 'detail/:id',
        canActivate: [authGuard,authorizeGuard],
        component: OrderDetailComponent,
      
    },
    {
        canActivate: [authGuard],
        path: 'product-detail-order/:id',
        component: OrderDetailProductPopupComponent,

    },
    {
        canActivate: [authGuard],
        path: 'report/sale',
        component: ReportSaleComponent,
    },

];
