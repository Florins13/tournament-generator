import { redirect, type RouteObject } from 'react-router';
import { authMiddleware } from '../auth/authMiddleware';
import { Loading } from '../components/Loading/Loading';

// A factory, not a constant: React Router mutates route objects when lazy properties resolve,
// so every router (app and tests) needs its own copy.
export const createRoutes = (): RouteObject[] => [
  {
    HydrateFallback: Loading,
    children: [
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
        middleware: [authMiddleware],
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
      { path: '*', loader: () => redirect('/login') },
    ],
  },
];
