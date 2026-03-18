import { Routes } from '@angular/router';
import { authorizeGuard } from 'app/core/guards/authorize.guard';
import { SaleSearchProductMobileComponent } from './sale-search-product-mobile/sale-search-product-mobile.component';
import { SaleSearchCustomerMobileComponent } from './sale-search-customer-mobile/sale-search-customer-mobile.component';
import { SaleCartMobileComponent } from './sale-cart-mobile/sale-cart-mobile.component';
import { SaleSaleingMobileComponent } from './sale-saleing-mobile/sale-saleing-mobile.component';
import { SalePaymentMobileComponent } from './sale-payment-mobile/sale-payment-mobile.component';
import { SaleProductDetailOrderMobileComponent } from './sale-product-detail-order-mobile/sale-product-detail-order-mobile.component';
import { SaleHdotherOrderComponent } from './sale-hdother-order/sale-hdother-order.component';


export const saleCreateMobileRoutes: Routes = [
    {
        path: '',
        component: SaleSaleingMobileComponent,
    },
    {
        path: 'search-product/:id',
        component: SaleSearchProductMobileComponent,

    },
    {
        path: 'search-customer',
        component: SaleSearchCustomerMobileComponent,

    },
    {
        path: 'carts',
        component: SaleCartMobileComponent,

    },
    {
        path: 'saleing',
        component: SaleSaleingMobileComponent,
    },
    {
        path: 'product-detail/:id',
        component: SaleProductDetailOrderMobileComponent,

    },
  
    {
        path: 'payment',
        component: SalePaymentMobileComponent,

    },
    {
        path: 'otherhd/:id',
        component: SaleHdotherOrderComponent,

    },
];
