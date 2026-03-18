import { Routes } from '@angular/router';
import { UserDataComponent } from './user-data/user-data.component';

export const userRoutes: Routes = [
    {
        path: '',
        component: UserDataComponent,
    },
    // {
    //     path: 'create',
    //     component: ProductCreateComponent,
    // },

    // {
    //     path: 'detail/:id',
    //     component: ProductDetailComponent,
    // },
];
