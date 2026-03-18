import { Routes } from "@angular/router";
import { LoginComponent } from "./login/login.component";
import { ResetPasswordComponent } from "./reset-password/reset-password.component";
import { notLoggedInGuard } from "app/core/guards/not-logged-in.guard";

export const authRoutes: Routes = [
  {
    path: 'login',
    component: LoginComponent,
    canActivate: [notLoggedInGuard]
  },
  { path: 'reset-password', component: ResetPasswordComponent }
];