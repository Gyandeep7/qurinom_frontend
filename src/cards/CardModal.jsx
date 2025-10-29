import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { updateCard, addComment, deleteCard } from '../store/slices/cardsSlice.js';

export default function CardModal({ card, onClose }) {
  const dispatch = useDispatch();
  const [title, setTitle] = useState(card?.title || '');
  const [description, setDescription] = useState(card?.description || '');
  const [dueDate, setDueDate] = useState(card?.dueDate ? card.dueDate.slice(0, 10) : '');
  const [labels, setLabels] = useState((card?.labels || []).join(', '));
  const [comment, setComment] = useState('');

  if (!card) return null;

  const save = async () => {
    await dispatch(updateCard({ id: card._id, payload: { title, description, dueDate: dueDate || null, labels: labels.split(',').map((s) => s.trim()).filter(Boolean) } }));
    onClose();
  };

  const addC = async () => {
    if (!comment.trim()) return;
    await dispatch(addComment({ id: card._id, text: comment.trim() }));
    setComment('');
  };

  const remove = async () => {
    await dispatch(deleteCard(card._id));
    onClose();
  };

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ background: 'white', padding: 16, borderRadius: 8, width: 520, maxHeight: '80vh', overflow: 'auto' }}>
        <h3>Edit Card</h3>
        <div style={{ display: 'grid', gap: 8 }}>
          <label>Title</label>
          <input value={title} onChange={(e) => setTitle(e.target.value)} />
          <label>Description</label>
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={5} />
          <label>Due Date</label>
          <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
          <label>Labels (comma separated)</label>
          <input value={labels} onChange={(e) => setLabels(e.target.value)} />
        </div>
        <div style={{ marginTop: 12, display: 'flex', gap: 8 }}>
          <button onClick={save}>Save</button>
          <button onClick={onClose}>Close</button>
          <button onClick={remove} style={{ marginLeft: 'auto', color: 'white', background: 'crimson' }}>Delete</button>
        </div>
        <hr style={{ margin: '12px 0' }} />
        <div>
          <h4>Comments</h4>
          <div style={{ display: 'flex', gap: 6 }}>
            <input placeholder="Write a comment" value={comment} onChange={(e) => setComment(e.target.value)} style={{ flex: 1 }} />
            <button onClick={addC}>Add</button>
          </div>
          <ul>
            {(card.comments || []).slice().reverse().map((c) => (
              <li key={c._id}>
                <div style={{ fontSize: 12, opacity: 0.7 }}>{new Date(c.createdAt).toLocaleString()}</div>
                <div>{c.text}</div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}



