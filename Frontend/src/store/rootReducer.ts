import { combineReducers } from '@reduxjs/toolkit';
import session from './slices/sessionSlice';
import connection from './slices/connectionSlice';
import preferences from './slices/preferencesSlice';
import ui from './slices/uiSlice';

export const rootReducer = combineReducers({ session, connection, preferences, ui });
export type RootState = ReturnType<typeof rootReducer>;
