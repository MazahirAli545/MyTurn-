import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export type UserRole = 'patient' | 'caregiver' | 'staff';

export interface SessionState {
  isAuthenticated: boolean;
  role: UserRole | null;
  userId: string | null;
}

const initialState: SessionState = { isAuthenticated: false, role: null, userId: null };

// Session (client) state only. Tokens live in secure storage, never here.
export const sessionSlice = createSlice({
  name: 'session',
  initialState,
  reducers: {
    setSession(state, action: PayloadAction<{ role: UserRole; userId: string }>) {
      state.isAuthenticated = true;
      state.role = action.payload.role;
      state.userId = action.payload.userId;
    },
    resetSession: () => initialState,
  },
});

export const { setSession, resetSession } = sessionSlice.actions;
export default sessionSlice.reducer;
