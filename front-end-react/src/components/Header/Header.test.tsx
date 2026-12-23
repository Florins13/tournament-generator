import { expect, test } from 'vite-plus/test';
import { render } from 'vitest-browser-react';
import { Header } from './Header';

test('shows the brand and the system status', async () => {
  const screen = await render(<Header />);

  await expect.element(screen.getByText('TOURNAMENT.GEN')).toBeVisible();
  await expect.element(screen.getByText('SYS ONLINE')).toBeVisible();
  await expect.element(screen.getByText('AUTH ACTIVE')).toBeVisible();
});
