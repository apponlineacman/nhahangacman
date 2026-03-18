import { Routes } from "@angular/router";
import { FeaturesComponent } from "./features.component";
import { NotFoundComponent } from "app/public/not-found/not-found.component";
import { authGuard } from "app/core/guards/auth.guard";


export const features: Routes = [
  {
    path: '',
    component: FeaturesComponent,
    children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full',
      },
      {
        path: 'dashboard',
        canActivate: [authGuard],
        loadChildren: () =>
          import('./dashboard/dashboard.routes').then((m) => m.dashboardRoutes),
      },
      {
        path: 'invoice',
        canActivate: [authGuard],
        loadChildren: () =>
          import('./invoice/invoice.routes').then((m) => m.invoiceRoutes),
      },
      {
        path: 'sale',
        canActivate: [authGuard],
        loadChildren: () =>
          import('./sales/sale/sale.routes').then((m) => m.saleRoutes),
      },
      {
        path: 'customer',
        canActivate: [authGuard],
        loadChildren: () =>
          import('./sales/customer/customer.routes').then((m) => m.customerRoutes),
      },
      {
        path: 'product',
        canActivate: [authGuard],
        loadChildren: () =>
          import('./sales/product/product.routes').then((m) => m.productRoutes),
      },
      {
        path: 'bill',
        canActivate: [authGuard],
        loadChildren: () =>
          import('./bill/bill.routes').then((m) => m.billRoutes),
      },
      {
        path: 'profile',
        canActivate: [authGuard],
        loadChildren: () =>
          import('./profile/profile.routes').then((m) => m.profilesRoutes),
      },
      {
        path: 'user',
        canActivate: [authGuard],
        loadChildren: () =>
          import('./users/users.routes').then((m) => m.userRoutes),
      },
      {
        path: 'role',
        canActivate: [authGuard],
        loadChildren: () =>
          import('./roles/roles.routes').then((m) => m.roleRoutes),
      },
        {
    path: 'order-test',
    loadComponent: () => import('./Order/order-test/order-test.component')
      .then(m => m.OrderTestComponent)
  },
    ],
    canActivate: [authGuard]
  },
  { path: '**', component: NotFoundComponent },
];