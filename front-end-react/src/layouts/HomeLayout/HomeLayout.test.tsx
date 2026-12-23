import { expect, test } from 'vite-plus/test';
import { createRoutesStub } from 'react-router';
import { render } from 'vitest-browser-react';
import { HomeLayout } from './HomeLayout';

test('renders the matched child route inside <main> (Outlet)', async () => {
  const Stub = createRoutesStub([
    {
      path: '/home',
      Component: HomeLayout,
      children: [{ path: 'view', Component: () => <p>child page</p> }],
    },
  ]);
  const screen = await render(<Stub initialEntries={['/home/view']} />);

  await expect.element(screen.getByRole('main').getByText('child page')).toBeVisible();
  await expect.element(screen.getByRole('navigation')).toBeVisible();
});
