import { inject } from "@angular/core";
import { CanActivateFn, Router } from "@angular/router";
import { AuthService } from "../services/api/auth.service";


export const authGuard: CanActivateFn = async (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const token = authService.getToken();
  const loggedIn = token && await authService.isCheckIsLogin();

  if (loggedIn) return true;


  authService.logout();

  return router.parseUrl('/auth/login');
};


