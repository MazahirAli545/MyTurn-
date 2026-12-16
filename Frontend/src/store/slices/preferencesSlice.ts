import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export type ThemePreference = 'system' | 'light' | 'dark';

export interface PreferencesState {
  theme: ThemePreference;
  locale: string;
  notificationsEnabled: boolean;
}

const initialState: PreferencesState = { theme: 'system', locale: 'en', notificationsEnabled: true };

// User preferences; persisted via Redux Persist.
export const preferencesSlice = createSlice({
  name: 'preferences',
  initialState,
  reducers: {
    setTheme(state, action: PayloadAction<ThemePreference>) {
      state.theme = action.payload;
    },
    setLocale(state, action: PayloadAction<string>) {
      state.locale = action.payload;
    },
    setNotificationsEnabled(state, action: PayloadAction<boolean>) {
      state.notificationsEnabled = action.payload;
    },
  },
});

export const { setTheme, setLocale, setNotificationsEnabled } = preferencesSlice.actions;
export default preferencesSlice.reducer;
