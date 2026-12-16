import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export type ConnectionStatus = 'live' | 'reconnecting' | 'stale' | 'offline';

export interface ConnectionState {
  status: ConnectionStatus;
  lastUpdatedAt: number | null;
}

const initialState: ConnectionState = { status: 'offline', lastUpdatedAt: null };

// Real-time connection status, driven by the socket layer (Phase 8/9).
export const connectionSlice = createSlice({
  name: 'connection',
  initialState,
  reducers: {
    setStatus(state, action: PayloadAction<ConnectionStatus>) {
      state.status = action.payload;
    },
    markUpdated(state, action: PayloadAction<number>) {
      state.lastUpdatedAt = action.payload;
    },
  },
});

export const { setStatus, markUpdated } = connectionSlice.actions;
export default connectionSlice.reducer;
