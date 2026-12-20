import { Routes } from '@angular/router';
import { authGuard } from './auth/auth.guard';

export const routes: Routes = [
  // { path: '', redirectTo: 'login', pathMatch: 'full' },
  {
    path: 'legumes',
    loadComponent: () => import('./legumes/legumes').then((m) => m.Legumes),
  },
  {
    path: 'login',
    loadComponent: () => import('./login/login.component').then((m) => m.LoginComponent),
  },
  {
    path: 'register',
    loadComponent: () => import('./register/register.component').then((m) => m.RegisterComponent),
  },
  {
    path: 'home',
    loadComponent: () => import('./home/home.component').then((m) => m.HomeComponent),
    canActivate: [authGuard],
    children: [
      {
        path: 'view',
        loadComponent: () => import('./view/view.component').then((m) => m.ViewComponent),
      },
      {
        path: 'new-tournament',
        loadComponent: () =>
          import('./new-tournament/new-tournament.component').then((m) => m.NewTournamentComponent),
      },
      {
        path: 'editTournament/:id',
        loadComponent: () =>
          import('./edit-tournament/edit-tournament.component').then((m) => m.EditTournamentComponent),
      },
    ],
  },
  { path: '**', redirectTo: 'login' },
];
