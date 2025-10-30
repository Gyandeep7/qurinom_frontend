import { useEffect, useMemo, useState, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchLists, createList as createListAction, renameList as renameListAction, deleteList as deleteListAction, reorderLists as reorderListsAction } from '../store/slices/listsSlice.js';
import { fetchCardsByList, createCard as createCardAction, moveCard as moveCardAction } from '../store/slices/cardsSlice.js';
import { DndProvider, useDrag, useDrop } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import CardModal from '../cards/CardModal.jsx';
import { fetchMembers, inviteMember, updateMemberRole, removeMember } from '../store/slices/boardsSlice.js';
import { Alert, Box, Button, MenuItem, Paper, Select, Stack, TextField, Typography } from '@mui/material';

export default function BoardView() {
  const { boardId } = useParams();
  const dispatch = useDispatch();
  const lists = useSelector((s) => s.lists.byBoard[boardId] || []);
  const loading = useSelector((s) => s.lists.loading);
  const [error, setError] = useState('');
  const [activeCard, setActiveCard] = useState(null);
  const [query, setQuery] = useState('');
  const members = useSelector((s) => s.boards.membersByBoard[boardId] || []);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('editor');
  const [newTitle, setNewTitle] = useState('');

  const load = async () => {
    try {
      await dispatch(fetchLists(boardId)).unwrap();
      const listsNow = (await Promise.resolve().then(() => lists)) || [];
      for (const l of listsNow) {
        dispatch(fetchCardsByList(l._id));
      }
    } catch (e) {
      setError('Failed to load lists');
    }
  };

  useEffect(() => {
    load();
    dispatch(fetchMembers(boardId));
  }, [boardId]);

  const createList = async () => {
    if (!newTitle.trim()) return;
    await dispatch(createListAction({ boardId, title: newTitle.trim(), position: lists.length })).unwrap();
    setNewTitle('');
  };

  const renameList = async (id) => {
    const title = prompt('New list title?');
    if (!title) return;
    await dispatch(renameListAction({ id, title })).unwrap();
  };

  const deleteList = async (id) => {
    if (!confirm('Delete this list?')) return;
    await dispatch(deleteListAction(id)).unwrap();
  };

  // DnD types
  const ITEM_TYPES = useMemo(() => ({ LIST: 'LIST', CARD: 'CARD' }), []);

  // List column with DnD
  function ListColumn({ list, index, moveList }) {
    const ref = useRef(null);
    const [, drop] = useDrop({
      accept: ITEM_TYPES.LIST,
      hover(item) {
        if (!ref.current || item.index === index) return;
        moveList(item.index, index);
        item.index = index;
      }
    });
    const [{ isDragging }, drag] = useDrag({
      type: ITEM_TYPES.LIST,
      item: { id: list._id, index },
      collect: (monitor) => ({ isDragging: monitor.isDragging() })
    });
    drag(drop(ref));
    return (
      <div ref={ref} style={{ opacity: isDragging ? 0.5 : 1, background: '#f3f3f3', padding: 12, borderRadius: 6, minWidth: 260 }}>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <strong>{list.title}</strong>
          <button onClick={() => renameList(list._id)}>Rename</button>
          <button onClick={() => deleteList(list._id)}>Delete</button>
        </div>
        <CardList listId={list._id} boardId={boardId} ITEM_TYPES={ITEM_TYPES} onOpenCard={setActiveCard} query={query} />
      </div>
    );
  }

  // Cards inside a list
  function CardList({ listId, boardId, ITEM_TYPES, onOpenCard, query }) {
    const cards = useSelector((s) => s.cards.byList[listId] || []);
    const [title, setTitle] = useState('');
    const dispatchLocal = useDispatch();

    useEffect(() => { dispatchLocal(fetchCardsByList(listId)); }, [listId]);

    const add = async () => {
      if (!title.trim()) return;
      await dispatchLocal(createCardAction({ boardId, listId, title: title.trim(), position: cards.length }));
      setTitle('');
    };

    const move = async (cardId, toPosition, toListId) => {
      await dispatch(moveCardAction({ id: cardId, toListId, toPosition }));
    };

    const moveCardLocal = (dragIndex, hoverIndex) => {
      // local reorder
      const updated = [...cards];
      const [removed] = updated.splice(dragIndex, 1);
      updated.splice(hoverIndex, 0, removed);
      // optimistic update
      // Note: keeping it simple; full local state mgmt omitted for brevity
    };

    return (
      <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 8 }}>
        {[...cards]
          .sort((a, b) => (a.position ?? 0) - (b.position ?? 0))
          .filter((c) => !query || c.title.toLowerCase().includes(query.toLowerCase()))
          .map((c, idx) => (
            <CardItem key={c._id} card={c} index={idx} listId={listId} ITEM_TYPES={ITEM_TYPES} onMove={move} onHoverReorder={moveCardLocal} onOpen={() => onOpenCard(c)} />
          ))}
        <div>
          <input placeholder="New card title" value={title} onChange={(e) => setTitle(e.target.value)} />
          <button onClick={add} style={{ marginLeft: 6 }}>Add</button>
        </div>
      </div>
    );
  }

  function CardItem({ card, index, listId, ITEM_TYPES, onMove, onHoverReorder, onOpen }) {
    const ref = useRef(null);
    const [, drop] = useDrop({
      accept: [ITEM_TYPES.CARD],
      hover(item) {
        if (item.id === card._id) return;
        if (item.listId === listId && item.index !== index) {
          onHoverReorder(item.index, index);
          item.index = index;
        }
      },
      drop(item) {
        const toPosition = index;
        const toListId = listId !== item.listId ? listId : undefined;
        onMove(item.id, toPosition, toListId);
      }
    });
    const [{ isDragging }, drag] = useDrag({
      type: ITEM_TYPES.CARD,
      item: { id: card._id, index, listId },
      collect: (monitor) => ({ isDragging: monitor.isDragging() })
    });
    drag(drop(ref));
    return (
      <div ref={ref} style={{ opacity: isDragging ? 0.5 : 1, background: 'white', borderRadius: 6, padding: 8, boxShadow: '0 1px 2px rgba(0,0,0,0.08)' }}>
        {/* <div onClick={onOpen} style={{ cursor: 'pointer' }}>{card.title}</div> */}
      </div>
    );
  }

  // list move ordering, then persist
  const moveList = (from, to) => {
    const arr = [...lists];
    const [removed] = arr.splice(from, 1);
    arr.splice(to, 0, removed);
  };

  const persistListOrder = async () => {
    const orders = (lists || []).map((l, idx) => ({ id: l._id, position: idx }));
    await dispatch(reorderListsAction({ boardId, orders }));
  };

  return (
    <div>
      <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 2, flexWrap: 'wrap' }}>
        <Typography variant="h5" sx={{ mr: 1 }}>Board</Typography>
        <Button component={Link} to="/">Back</Button>
      </Stack>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ mb: 2 }}>
        <TextField size="small" label="New list title" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} />
        <Button variant="contained" onClick={createList}>Add List</Button>
        <Button variant="outlined" onClick={persistListOrder}>Save Order</Button>
        <TextField size="small" label="Search cards" value={query} onChange={(e) => setQuery(e.target.value)} sx={{ minWidth: 220 }} />
      </Stack>
      <Paper variant="outlined" sx={{ p: 2, mb: 2 }} aria-label="Members">
        <Typography variant="subtitle1" sx={{ mb: 1 }}>Members</Typography>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} alignItems="center" sx={{ mb: 1 }}>
          <TextField size="small" id="inviteEmail" label="Invite by email" placeholder="email@example.com" value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} />
          <Select size="small" value={inviteRole} onChange={(e) => setInviteRole(e.target.value)}>
            <MenuItem value="admin">Admin</MenuItem>
            <MenuItem value="editor">Editor</MenuItem>
            <MenuItem value="viewer">Viewer</MenuItem>
          </Select>
          <Button variant="contained" onClick={() => { if (inviteEmail) { dispatch(inviteMember({ boardId, email: inviteEmail, role: inviteRole })); setInviteEmail(''); } }}>Invite</Button>
        </Stack>
        <Stack component="ul" sx={{ m: 0, p: 0 }}>
          {members.map((m) => (
            <Stack component="li" key={m.id} direction={{ xs: 'column', sm: 'row' }} spacing={1} alignItems="center" justifyContent="space-between" sx={{ listStyle: 'none', py: 0.5 }}>
              <Typography>{m.user.name} ({m.user.email})</Typography>
              <Stack direction="row" spacing={1} alignItems="center">
                <Select size="small" value={m.role} onChange={(e) => dispatch(updateMemberRole({ boardId, memberId: m.id, role: e.target.value }))}>
                  <MenuItem value="admin">Admin</MenuItem>
                  <MenuItem value="editor">Editor</MenuItem>
                  <MenuItem value="viewer">Viewer</MenuItem>
                </Select>
                <Button color="error" onClick={() => dispatch(removeMember({ boardId, memberId: m.id }))}>Remove</Button>
              </Stack>
            </Stack>
          ))}
        </Stack>
      </Paper>
      {error && <div style={{ color: 'red' }}>{error}</div>}
      {loading ? (
        <Typography>Loading...</Typography>
      ) : (
        <DndProvider backend={HTML5Backend}>
          <Box sx={{ display: 'flex', gap: 1.5, overflowX: 'auto' }}>
            {lists.map((l, idx) => (
              <ListColumn key={l._id} list={l} index={idx} moveList={moveList} />
            ))}
          </Box>
        </DndProvider>
      )}
      {activeCard && <CardModal card={activeCard} onClose={() => setActiveCard(null)} />}
    </div>
  );
}


