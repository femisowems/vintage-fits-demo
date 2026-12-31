import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import DemoPopup, { DEMO_POPUP_STORAGE_KEY } from '../DemoPopup';

beforeEach(() => {
  window.localStorage.clear();
  jest.useFakeTimers();
});

afterEach(() => {
  jest.runOnlyPendingTimers();
  jest.useRealTimers();
});

function renderAndOpen() {
  render(<DemoPopup />);
  act(() => jest.advanceTimersByTime(350));
  return screen.getByRole('dialog', { name: /demo mode/i });
}

test('shows on first visit and Got it remembers dismissal', async () => {
  const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
  const dialog = renderAndOpen();
  expect(dialog).toHaveAttribute('aria-modal', 'true');
  expect(
    screen.getByText(/sample catalogue, cart and checkout are simulated/i),
  ).toBeInTheDocument();

  await user.click(screen.getByRole('button', { name: /got it/i }));

  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  expect(window.localStorage.getItem(DEMO_POPUP_STORAGE_KEY)).toBe('1');
});

test('does not auto-show after dismissal, but Demo pill reopens it', async () => {
  window.localStorage.setItem(DEMO_POPUP_STORAGE_KEY, '1');
  const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
  render(<DemoPopup />);
  act(() => jest.advanceTimersByTime(1000));
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

  await user.click(screen.getByRole('button', { name: /^demo$/i }));
  expect(
    screen.getByRole('dialog', { name: /demo mode/i }),
  ).toBeInTheDocument();

  await user.click(screen.getByRole('button', { name: /close demo notice/i }));
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});

test('Escape and backdrop tap dismiss the popup', () => {
  renderAndOpen();
  fireEvent.keyDown(document, { key: 'Escape' });
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  expect(window.localStorage.getItem(DEMO_POPUP_STORAGE_KEY)).toBe('1');

  fireEvent.click(screen.getByRole('button', { name: /^demo$/i }));
  fireEvent.mouseDown(screen.getByTestId('demo-popup-backdrop'));
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});
