import {
  getCrashlytics,
  log,
  recordError,
  setAttributes,
  setUserId,
} from '@react-native-firebase/crashlytics';

function getClient() {
  return getCrashlytics();
}

export const CrashlyticsService = {
  // Set authenticated user
  setUser: async (userId: string): Promise<void> => {
    try {
      await setUserId(getClient(), String(userId));
    } catch (error) {
      console.warn('[Crashlytics] Failed to set user:', error);
    }
  },

  // Clear user on logout
  clearUser: async (): Promise<void> => {
    try {
      await setUserId(getClient(), '');
    } catch (error) {
      console.warn('[Crashlytics] Failed to clear user:', error);
    }
  },

  // Attach additional context (all values converted to strings)
  setContext: async (attributes: Record<string, unknown>): Promise<void> => {
    try {
      const normalized: Record<string, string> = {};
      for (const [key, value] of Object.entries(attributes)) {
        if (value !== undefined && value !== null) {
          normalized[key] = String(value);
        }
      }
      await setAttributes(getClient(), normalized);
    } catch (error) {
      console.warn('[Crashlytics] Failed to set attributes:', error);
    }
  },

  // Add breadcrumb/log attached to subsequent crash or non-fatal reports
  log: (message: string): void => {
    try {
      log(getClient(), message);
    } catch (error) {
      console.warn('[Crashlytics] Failed to write log:', error);
    }
  },

  // Report non-fatal errors safely
  recordError: (error: unknown, jsErrorName?: string): void => {
    try {
      const normalizedError =
        error instanceof Error ? error : new Error(String(error));
      recordError(getClient(), normalizedError, jsErrorName);
    } catch (err) {
      console.warn('[Crashlytics] Failed to record error:', err);
    }
  },
};