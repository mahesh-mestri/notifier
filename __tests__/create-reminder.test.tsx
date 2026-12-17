import {
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react-native';

import AppProviders from '../src/providers/AppProviders';
import CreateReminder from '../src/screens/reminders/CreateReminder';
import { createReminder } from '../src/store/feature/reminder/reminderSlice';

const mockUnwrap = jest.fn();

jest.mock('../src/store/feature/reminder/reminderSlice', () => {
  const actual = jest.requireActual(
    '../src/store/feature/reminder/reminderSlice',
  );
  return {
    __esModule: true,
    ...actual,
    default: actual.default,
    createReminder: jest.fn(() => () => ({ unwrap: mockUnwrap })),
  };
});

const mockedCreateReminder = jest.mocked(createReminder);

describe('CreateReminder', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('shows the create reminder button', async () => {
    await render(<CreateReminder />, { wrapper: AppProviders });

    expect(screen.getByTestId('create-reminder-button')).toBeOnTheScreen();
  });

  it('shows a validation error when title is empty', async () => {
    await render(<CreateReminder />, { wrapper: AppProviders });

    await fireEvent.press(screen.getByTestId('create-reminder-button'));

    expect(
      await screen.findByTestId('create-reminder-title-error'),
    ).toBeOnTheScreen();
  });

  it('clears the title error when user starts typing', async () => {
    await render(<CreateReminder />, { wrapper: AppProviders });

    await fireEvent.press(screen.getByTestId('create-reminder-button'));
    expect(
      await screen.findByTestId('create-reminder-title-error'),
    ).toBeOnTheScreen();

    await fireEvent.changeText(
      screen.getByTestId('create-reminder-title-input'),
      'Buy milk',
    );

    await waitFor(() => {
      expect(
        screen.queryByTestId('create-reminder-title-error'),
      ).not.toBeOnTheScreen();
    });
  });

  it('updates title and description inputs', async () => {
    await render(<CreateReminder />, { wrapper: AppProviders });

    await fireEvent.changeText(
      screen.getByTestId('create-reminder-title-input'),
      'Drink water',
    );
    await fireEvent.changeText(
      screen.getByTestId('create-reminder-description-input'),
      'Drink 2 glasses every hour',
    );

    await waitFor(() => {
      expect(
        screen.getByTestId('create-reminder-title-input'),
      ).toHaveDisplayValue('Drink water');
      expect(
        screen.getByTestId('create-reminder-description-input'),
      ).toHaveDisplayValue('Drink 2 glasses every hour');
    });
  });

  describe('Schedule Submissions', () => {
    it('submits the ONCE payload', async () => {
      mockUnwrap.mockResolvedValueOnce({ id: '1' });
      await render(<CreateReminder />, { wrapper: AppProviders });

      await fireEvent.changeText(
        await screen.findByTestId('create-reminder-title-input'),
        'Doctor appointment',
      );
      await fireEvent.press(screen.getByTestId('create-reminder-button'));

      await waitFor(() => {
        expect(mockedCreateReminder).toHaveBeenCalledTimes(1);
      });

      const payload = mockedCreateReminder.mock.calls[0][0];
      expect(payload).toMatchObject({
        title: 'Doctor appointment',
        scheduleType: 'ONCE',
        schedule: {
          type: 'ONCE',
          reminderDate: expect.any(String),
          reminderTime: expect.any(String),
          timeZone: expect.any(String),
        },
      });
    });

    it('submits the INTERVAL payload', async () => {
      mockUnwrap.mockResolvedValueOnce({ id: '2' });
      await render(<CreateReminder />, { wrapper: AppProviders });

      await fireEvent.changeText(
        await screen.findByTestId('create-reminder-title-input'),
        'Drink water',
      );
      await fireEvent.press(screen.getByTestId('schedule-type-INTERVAL'));
      await fireEvent.press(screen.getByTestId('interval-increment-button'));
      await fireEvent.press(screen.getByTestId('create-reminder-button'));

      await waitFor(() => {
        expect(mockedCreateReminder).toHaveBeenCalledTimes(1);
      });

      const payload = mockedCreateReminder.mock.calls[0][0];
      expect(payload).toMatchObject({
        title: 'Drink water',
        scheduleType: 'INTERVAL',
        schedule: {
          type: 'INTERVAL',
          startDate: expect.any(String),
          endDate: undefined,
          intervalValue: 31,
          intervalUnit: 'MINUTES',
          windowStartTime: expect.any(String),
          windowEndTime: expect.any(String),
          timeZone: expect.any(String),
        },
      });
    });

    it('submits the DAILY payload', async () => {
      mockUnwrap.mockResolvedValueOnce({ id: '3' });
      await render(<CreateReminder />, { wrapper: AppProviders });

      await fireEvent.changeText(
        await screen.findByTestId('create-reminder-title-input'),
        'Take vitamins',
      );
      await fireEvent.press(screen.getByTestId('schedule-type-DAILY'));
      await fireEvent.press(screen.getByTestId('create-reminder-button'));

      await waitFor(() => {
        expect(mockedCreateReminder).toHaveBeenCalledTimes(1);
      });

      const payload = mockedCreateReminder.mock.calls[0][0];
      expect(payload).toMatchObject({
        title: 'Take vitamins',
        scheduleType: 'DAILY',
        schedule: {
          type: 'DAILY',
          startDate: expect.any(String),
          endDate: undefined,
          reminderTime: expect.any(String),
          timeZone: expect.any(String),
        },
      });
    });

    it('submits the WEEKLY payload', async () => {
      mockUnwrap.mockResolvedValueOnce({ id: '4' });
      await render(<CreateReminder />, { wrapper: AppProviders });

      await fireEvent.changeText(
        await screen.findByTestId('create-reminder-title-input'),
        'Gym workout',
      );
      await fireEvent.press(screen.getByTestId('schedule-type-WEEKLY'));
      await fireEvent.press(screen.getByTestId('weekly-day-1')); // Mon
      await fireEvent.press(screen.getByTestId('weekly-day-3')); // Wed
      await fireEvent.press(screen.getByTestId('create-reminder-button'));

      await waitFor(() => {
        expect(mockedCreateReminder).toHaveBeenCalledTimes(1);
      });

      const payload = mockedCreateReminder.mock.calls[0][0];
      expect(payload).toMatchObject({
        title: 'Gym workout',
        scheduleType: 'WEEKLY',
        schedule: {
          type: 'WEEKLY',
          startDate: expect.any(String),
          endDate: undefined,
          reminderTime: expect.any(String),
          weekdays: expect.arrayContaining([1, 3]),
          timeZone: expect.any(String),
        },
      });
    });

    it('submits the MONTHLY payload', async () => {
      mockUnwrap.mockResolvedValueOnce({ id: '5' });
      await render(<CreateReminder />, { wrapper: AppProviders });

      await fireEvent.changeText(
        await screen.findByTestId('create-reminder-title-input'),
        'Pay rent',
      );
      await fireEvent.press(screen.getByTestId('schedule-type-MONTHLY'));
      await fireEvent.press(screen.getByTestId('monthly-day-increment-button'));
      await fireEvent.press(screen.getByTestId('create-reminder-button'));

      await waitFor(() => {
        expect(mockedCreateReminder).toHaveBeenCalledTimes(1);
      });

      const payload = mockedCreateReminder.mock.calls[0][0];
      expect(payload).toMatchObject({
        title: 'Pay rent',
        scheduleType: 'MONTHLY',
        schedule: {
          type: 'MONTHLY',
          startDate: expect.any(String),
          endDate: undefined,
          reminderTime: expect.any(String),
          dayOfMonth: 2,
          timeZone: expect.any(String),
        },
      });
    });
  });
});