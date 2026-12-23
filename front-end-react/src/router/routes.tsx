import { redirect, type RouteObject } from 'react-router';
import { authMiddleware } from '../auth/authMiddleware';
import { Loading } from '../components/Loading/Loading';

/*
 * Equivalent of Angular's `app.routes.ts`.
 * `lazy.Component` = `loadComponent: () => import(...)`: each page becomes its own JS chunk.
 *
 * It's a factory (not a shared constant) because React Router MUTATES route objects
 * when a lazy property resolves (`route.lazy.Component = undefined`). Every router
 * (the app's one, and one per test) therefore needs its own fresh copy.
 */
export const createRoutes = (): RouteObject[] => [
  {
    // Pathless root route: no URL segment, just shared settings for every page.
    // `HydrateFallback` renders until the first lazy chunk has loaded.
    HydrateFallback: Loading,
    children: [
      {
        path: '/legumes',
        lazy: {
          Component: () => import('../pages/Legumes/LegumesPage').then((m) => m.LegumesPage),
        },
      },
      {
        path: '/login',
        lazy: { Component: () => import('../pages/Login/LoginPage').then((m) => m.LoginPage) },
      },
      {
        path: '/register',
        lazy: {
          Component: () => import('../pages/Register/RegisterPage').then((m) => m.RegisterPage),
        },
      },
      {
        path: '/home',
        middleware: [authMiddleware], // canActivate: [authGuard]
        lazy: {
          Component: () => import('../layouts/HomeLayout/HomeLayout').then((m) => m.HomeLayout),
        },
        children: [
          {
            path: 'view',
            lazy: { Component: () => import('../pages/View/ViewPage').then((m) => m.ViewPage) },
          },
          {
            path: 'new-tournament',
            lazy: {
              Component: () =>
                import('../pages/NewTournament/NewTournamentPage').then((m) => m.NewTournamentPage),
            },
          },
          {
            path: 'editTournament/:id',
            lazy: {
              Component: () =>
                import('../pages/EditTournament/EditTournamentPage').then(
                  (m) => m.EditTournamentPage,
                ),
            },
          },
        ],
      },
      // { path: '**', redirectTo: 'login' }
      { path: '*', loader: () => redirect('/login') },
    ],
  },
];
