import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { api } from '../../lib/api.js';

export const fetchBoards = createAsyncThunk('boards/fetchAll', async () => {
  const { data } = await api.get('/boards');
  return data.boards;
});

export const createBoard = createAsyncThunk('boards/create', async (name) => {
  const { data } = await api.post('/boards', { name });
  return data.board;
});

export const renameBoard = createAsyncThunk('boards/rename', async ({ id, name }) => {
  const { data } = await api.patch(`/boards/${id}`, { name });
  return data.board;
});

export const deleteBoard = createAsyncThunk('boards/delete', async (id) => {
  await api.delete(`/boards/${id}`);
  return id;
});

export const fetchMembers = createAsyncThunk('boards/members', async (boardId) => {
  const { data } = await api.get(`/boards/${boardId}/members`);
  return { boardId, members: data.members };
});

export const inviteMember = createAsyncThunk('boards/invite', async ({ boardId, email, role }) => {
  const { data } = await api.post(`/boards/${boardId}/invite`, { email, role });
  return { boardId, member: data.member };
});

export const updateMemberRole = createAsyncThunk('boards/updateRole', async ({ boardId, memberId, role }) => {
  const { data } = await api.patch(`/boards/${boardId}/members/${memberId}`, { role });
  return { boardId, member: data.member };
});

export const removeMember = createAsyncThunk('boards/removeMember', async ({ boardId, memberId }) => {
  await api.delete(`/boards/${boardId}/members/${memberId}`);
  return { boardId, memberId };
});

const boardsSlice = createSlice({
  name: 'boards',
  initialState: { items: [], loading: false, error: null, membersByBoard: {} },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchBoards.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchBoards.fulfilled, (state, action) => { state.loading = false; state.items = action.payload; })
      .addCase(fetchBoards.rejected, (state, action) => { state.loading = false; state.error = action.error.message; })
      .addCase(createBoard.fulfilled, (state, action) => { state.items.unshift(action.payload); })
      .addCase(renameBoard.fulfilled, (state, action) => {
        const idx = state.items.findIndex((b) => b._id === action.payload._id);
        if (idx >= 0) state.items[idx] = action.payload;
      })
      .addCase(deleteBoard.fulfilled, (state, action) => {
        state.items = state.items.filter((b) => b._id !== action.payload);
      })
      .addCase(fetchMembers.fulfilled, (state, action) => {
        state.membersByBoard[action.payload.boardId] = action.payload.members;
      })
      .addCase(inviteMember.fulfilled, (state, action) => {
        const arr = state.membersByBoard[action.payload.boardId] || [];
        state.membersByBoard[action.payload.boardId] = [...arr, action.payload.member];
      })
      .addCase(updateMemberRole.fulfilled, (state, action) => {
        const arr = state.membersByBoard[action.payload.boardId] || [];
        const idx = arr.findIndex((m) => m.id === action.payload.member.id);
        if (idx >= 0) arr[idx] = action.payload.member;
      })
      .addCase(removeMember.fulfilled, (state, action) => {
        const arr = state.membersByBoard[action.payload.boardId] || [];
        state.membersByBoard[action.payload.boardId] = arr.filter((m) => m.id !== action.payload.memberId);
      });
  }
});

export default boardsSlice.reducer;


