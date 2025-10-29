import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchBoards, createBoard as createBoardAction, renameBoard as renameBoardAction, deleteBoard as deleteBoardAction } from '../store/slices/boardsSlice.js';
import { Alert, Box, Button, List, ListItem, ListItemText, Stack, TextField, Typography } from '@mui/material';

export default function Dashboard() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { items: boards, loading, error } = useSelector((s) => s.boards);
  const [errorMsg, setErrorMsg] = useState('');
  const [newName, setNewName] = useState('');

  const load = async () => {
    try {
      await dispatch(fetchBoards()).unwrap();
    } catch (e) {
      const status = e?.status;
      const message = e?.message || 'Failed to load boards';
      if (status === 401) {
        setErrorMsg('Session expired. Please log in again.');
        navigate('/login');
      } else {
        setErrorMsg(message);
      }
    }
  };

  useEffect(() => {
    load();
  }, []);

  const createBoard = async () => {
    if (!newName.trim()) return;
    await dispatch(createBoardAction(newName.trim()));
    setNewName('');
  };

  const renameBoard = async (id) => {
    const name = prompt('New board name?');
    if (!name) return;
    await dispatch(renameBoardAction({ id, name }));
  };

  const deleteBoard = async (id) => {
    if (!confirm('Delete this board?')) return;
    await dispatch(deleteBoardAction(id));
  };

  return (
    <Box>
      <Typography variant="h5" sx={{ mb: 2 }}>Boards</Typography>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ mb: 2 }}>
        <TextField size="small" label="New board name" value={newName} onChange={(e) => setNewName(e.target.value)} />
        <Button variant="contained" onClick={createBoard}>Create</Button>
      </Stack>
      {(error || errorMsg) && <Alert severity="error" sx={{ mb: 2 }}>{error || errorMsg}</Alert>}
      {loading ? (
        <Typography>Loading...</Typography>
      ) : (
        <List>
          {boards.map((b) => (
            <ListItem key={b._id} secondaryAction={
              <Stack direction="row" spacing={1}>
                <Button size="small" onClick={() => renameBoard(b._id)}>Rename</Button>
                <Button size="small" color="error" onClick={() => deleteBoard(b._id)}>Delete</Button>
              </Stack>
            }>
              <ListItemText primary={<Link to={`/board/${b._id}`}>{b.name}</Link>} />
            </ListItem>
          ))}
        </List>
      )}
    </Box>
  );
}


