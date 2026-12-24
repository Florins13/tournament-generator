import { createBrowserRouter } from 'react-router';
import { createRoutes } from './routes';

// Created once, outside React (like Angular's `provideRouter(routes)` at bootstrap).
export const router = createBrowserRouter(createRoutes());
