import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { api } from '../../lib/api.js';

export const fetchCardsByList = createAsyncThunk('cards/fetchByList', async (listId) => {
  const { data } = await api.get(`/cards/list/${listId}`);
  return { listId, cards: data.cards };
});

export const createCard = createAsyncThunk('cards/create', async ({ boardId, listId, title, position }) => {
  const { data } = await api.post('/cards', { boardId, listId, title, position });
  return data.card;
});

export const updateCard = createAsyncThunk('cards/update', async ({ id, payload }) => {
  const { data } = await api.patch(`/cards/${id}`, payload);
  return data.card;
});

export const moveCard = createAsyncThunk('cards/move', async ({ id, toListId, toPosition }) => {
  const { data } = await api.post(`/cards/${id}/move`, { toListId, toPosition });
  return data.card;
});

export const deleteCard = createAsyncThunk('cards/delete', async (id) => {
  await api.delete(`/cards/${id}`);
  return id;
});

export const addComment = createAsyncThunk('cards/addComment', async ({ id, text }) => {
  const { data } = await api.post(`/cards/${id}/comments`, { text });
  return data.card;
});

const cardsSlice = createSlice({
  name: 'cards',
  initialState: { byList: {}, loading: false, error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchCardsByList.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchCardsByList.fulfilled, (state, action) => { state.loading = false; state.byList[action.payload.listId] = action.payload.cards; })
      .addCase(fetchCardsByList.rejected, (state, action) => { state.loading = false; state.error = action.error.message; })
      .addCase(createCard.fulfilled, (state, action) => {
        const card = action.payload;
        const arr = state.byList[card.list] || [];
        state.byList[card.list] = [...arr, card];
      })
      .addCase(updateCard.fulfilled, (state, action) => {
        const card = action.payload;
        const arr = state.byList[card.list] || [];
        const idx = arr.findIndex((c) => c._id === card._id);
        if (idx >= 0) arr[idx] = card;
      })
      .addCase(moveCard.fulfilled, (state, action) => {
        const card = action.payload;
        // Remove from all lists where it might exist
        for (const listId of Object.keys(state.byList)) {
          state.byList[listId] = (state.byList[listId] || []).filter((c) => c._id !== card._id);
        }
        const arr = state.byList[card.list] || [];
        state.byList[card.list] = [...arr, card];
      })
      .addCase(deleteCard.fulfilled, (state, action) => {
        const id = action.payload;
        for (const listId of Object.keys(state.byList)) {
          state.byList[listId] = (state.byList[listId] || []).filter((c) => c._id !== id);
        }
      })
      .addCase(addComment.fulfilled, (state, action) => {
        const card = action.payload;
        const arr = state.byList[card.list] || [];
        const idx = arr.findIndex((c) => c._id === card._id);
        if (idx >= 0) arr[idx] = card;
      });
  }
});

export default cardsSlice.reducer;


