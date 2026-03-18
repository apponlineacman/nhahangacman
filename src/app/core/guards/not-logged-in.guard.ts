import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/api/auth.service';
import { Location } from '@angular/common';
import { NetworkService } from '../services/network.service';

export const notLoggedInGuard: CanActivateFn = async (route, state) => {
  const router = inject(Router);
  const netWorkService = inject(NetworkService);
  const authService = inject(AuthService);
  const location = inject(Location);
  const token = authService.getToken();
  if (token && await authService.isCheckIsLogin()) {
    location.back();
    return false;
  }

  if (!netWorkService.isOffline()) {
    authService.logout();
  }
  
  return true;
};
