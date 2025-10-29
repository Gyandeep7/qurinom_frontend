import { configureStore } from '@reduxjs/toolkit';
import boardsReducer from './slices/boardsSlice.js';
import listsReducer from './slices/listsSlice.js';
import cardsReducer from './slices/cardsSlice.js';

export const store = configureStore({
  reducer: {
    boards: boardsReducer,
    lists: listsReducer,
    cards: cardsReducer
  }
});



