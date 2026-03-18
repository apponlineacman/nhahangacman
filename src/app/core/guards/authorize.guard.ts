import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/api/auth.service';

export const authorizeGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const authService = inject(AuthService);

  const currentRoute = state.url.split('?')[0];
  const apiRoute = findApiByRoute(currentRoute);

  const role = authService.getRoleFromToken();
  const permissions = authService.getPermissionsFromToken();
  const routesList = permissions.split(",");
    

  if (role == "1") {
    return true;
  }
  
  if (permissions == null) {
    return false;
  }
  
  if (!apiRoute) return false;
  
  
  if (routesList.includes(apiRoute)) {
    return true;
  }

  router.navigateByUrl("/public/forbidden")
  return false;
};


export const RouteApiMap: Record<string, string> = {
  //sale
  '/sale/detail/:id': "api/v1/order/getbyid/{id}",
  '/sale': "api/v1/order/search",
  '/sale/create': "api/v1/order/create",
  '/sale/delete': "api/v1/order/delete",
  '/sale/printpdf': 'api/v1/order/printPdf/{id}/{type}/{inchuyendoi}/{removeInvoice}',
  '/customer/create/order': 'api/v1/customer/create/order',
  '/customer/update/order': 'api/v1/customer/update/order',


  //category
  '/category': "api/v1/category/search",
  '/category/getbyid': "api/v1/category/getbyid/{id}",
  '/category/create': "api/v1/category/create",
  '/category/update': "api/v1/category/update/{id}",
  '/category/delete': "api/v1/category/delete",

  //product
  '/product': "api/v1/product/search",
  '/product/create': "api/v1/product/create-form",
  '/product/detail/:id': "api/v1/product/getbyid/{id}",
  '/product/update/:id': "api/v1/product/update-form/{id}",
  '/product/delete': "api/v1/product/delete/{year}",

  //customer
  '/customer': "api/v1/customer/search",
  '/customer/getbyid': "api/v1/customer/getbyid/{id}",
  '/customer/create': "api/v1/customer/create",
  '/customer/update': "api/v1/customer/update/{id}",
  '/customer/delete': "api/v1/customer/delete",

  //role
  '/role': "api/v1/role/search",
  '/role/getbyid': "api/v1/role/getbyid/{id}",
  '/role/create': "api/v1/role/create",
  '/role/update': "api/v1/role/update/{id}",
  '/role/delete': "api/v1/role/delete",

  //permission
  '/permission/search': "api/v1/permission/search",
  '/permission/getbyid': "api/v1/permission/getbyid/{id}",
  '/permission/create': "api/v1/permission/create",
  '/permission/update': "api/v1/permission/update/{id}",
  '/permission/delete': "api/v1/permission/delete",

  //user
  '/user': "api/v1/user/search",
  '/user/getbyid': "api/v1/user/getbyid/{id}",
  '/user/create': "api/v1/user/create",
  '/user/update': "api/v1/user/update/{id}",
  '/user/delete': "api/v1/user/delete",

  //bill
  '/bill': "api/v1/bill/search",
  '/bill/getbyid': "api/v1/bill/getbyid/{id}/{userId}",
  '/bill/create': "api/v1/bill/create",
  '/bill/update': "api/v1/bill/update/{id}",
  '/bill/delete': "api/v1/bill/delete",
  '/bill/setdefault': "api/v1/bill/setdefault",
  '/bill/createqr': "api/v1/bill/generate-qrcode",
  '/bill/print': "api/v1/bill/print",

  //bill-template
  '/bill-template': "api/v1/bill-template/search",
  '/bill-template/create': "api/v1/bill-template/create",


  //dashboard
  '/dashboard': "api/v1/dashboard/count",
  '/dashboard/chartsale': "api/v1/dashboard/report/chart/sale",
  '/dashboard/chartproduct': "api/v1/dashboard/report/chart/product",


  //donvi
  '/donvi/getbyid': "api/v1/donvi/getbyid/{id}",
  '/donvi/update': "api/v1/donvi/update/{id}",

  //report
  '/report/search':"api/v1/report/search"
};

function findApiByRoute(currentRoute: string): string | undefined {
  for (const [key, api] of Object.entries(RouteApiMap)) {
    // Biến pattern :id thành [^/]+ (bắt mọi giá trị không có '/')
    // Đồng thời chấp nhận cả trường hợp có hoặc không có phần id phía sau
    const regex = new RegExp(
      '^' + key.replace(/:\w+/g, '[^/]+') + '/?$'
    );
    if (regex.test(currentRoute)) {
      return api;
    }
  }
  return undefined;
}
