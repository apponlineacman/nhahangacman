import { Routes } from "@angular/router";
import { NotFoundComponent } from "./not-found/not-found.component";
import { AccessDeniedComponent } from "./access-denied/access-denied.component";

export const publicRoutes: Routes = [
  { path: 'not-found', component: NotFoundComponent },
  { path: 'forbidden', component: AccessDeniedComponent },
];