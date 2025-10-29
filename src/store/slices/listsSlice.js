import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { api } from '../../lib/api.js';

export const fetchLists = createAsyncThunk('lists/fetchByBoard', async (boardId) => {
  const { data } = await api.get(`/lists/board/${boardId}`);
  return { boardId, lists: data.lists };
});

export const createList = createAsyncThunk('lists/create', async ({ boardId, title, position }) => {
  const { data } = await api.post('/lists', { boardId, title, position });
  return data.list;
});

export const renameList = createAsyncThunk('lists/rename', async ({ id, title }) => {
  const { data } = await api.patch(`/lists/${id}`, { title });
  return data.list;
});

export const deleteList = createAsyncThunk('lists/delete', async (id) => {
  await api.delete(`/lists/${id}`);
  return id;
});

export const reorderLists = createAsyncThunk('lists/reorder', async ({ boardId, orders }) => {
  const { data } = await api.post('/lists/reorder', { boardId, orders });
  return { boardId, lists: data.lists };
});

const listsSlice = createSlice({
  name: 'lists',
  initialState: { byBoard: {}, loading: false, error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchLists.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchLists.fulfilled, (state, action) => { state.loading = false; state.byBoard[action.payload.boardId] = action.payload.lists; })
      .addCase(fetchLists.rejected, (state, action) => { state.loading = false; state.error = action.error.message; })
      .addCase(createList.fulfilled, (state, action) => {
        const list = action.payload;
        const arr = state.byBoard[list.board] || [];
        state.byBoard[list.board] = [...arr, list];
      })
      .addCase(renameList.fulfilled, (state, action) => {
        const list = action.payload;
        const arr = state.byBoard[list.board] || [];
        const idx = arr.findIndex((l) => l._id === list._id);
        if (idx >= 0) arr[idx] = list;
      })
      .addCase(deleteList.fulfilled, (state, action) => {
        const id = action.payload;
        for (const boardId of Object.keys(state.byBoard)) {
          state.byBoard[boardId] = (state.byBoard[boardId] || []).filter((l) => l._id !== id);
        }
      })
      .addCase(reorderLists.fulfilled, (state, action) => {
        state.byBoard[action.payload.boardId] = action.payload.lists;
      });
  }
});

export default listsSlice.reducer;



