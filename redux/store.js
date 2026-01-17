import { configureStore } from '@reduxjs/toolkit';
import userReducer from './slices/userSlice';
import eventReducer from './slices/eventSlice';
import mediaReducer from './slices/mediaSlice';
import mapReducer from './slices/mapSlice';
import syncReducer from './slices/syncSlice';
import analysisReducer from './slices/analysisSlice';

const store = configureStore({
  reducer: {
    user: userReducer,
    events: eventReducer,
    media: mediaReducer,
    map: mapReducer,
    sync: syncReducer,
    analysis: analysisReducer,
  },
});

export default store;
