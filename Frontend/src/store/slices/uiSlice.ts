import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export interface UiState {
  globalLoading: boolean;
}

const initialState: UiState = { globalLoading: false };

// Cross-cutting UI flags (loading architecture foundation).
export const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setGlobalLoading(state, action: PayloadAction<boolean>) {
      state.globalLoading = action.payload;
    },
  },
});

export const { setGlobalLoading } = uiSlice.actions;
export default uiSlice.reducer;
