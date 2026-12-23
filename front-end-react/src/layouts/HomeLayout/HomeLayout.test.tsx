import { expect, test } from 'vite-plus/test';
import { render } from 'vitest-browser-react';
import { HomeLayout } from './HomeLayout';

test('renders its children inside <main>', async () => {
  const screen = await render(
    <HomeLayout>
      <p>projected content</p>
    </HomeLayout>,
  );

  const main = screen.getByRole('main');
  await expect.element(main.getByText('projected content')).toBeVisible();
  await expect.element(screen.getByRole('navigation')).toBeVisible();
});
