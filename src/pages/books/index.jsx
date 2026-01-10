import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { deleteBook, fetchBooksList } from '../../api/books';

function Toast({ text, onClose }) {
  useEffect(() => {
    if (!text) return;
    const t = setTimeout(onClose, 2500);
    return () => clearTimeout(t);
  }, [text, onClose]);

  if (!text) return null;

  return (
    <div style={{
      position: 'fixed',
      right: 16,
      bottom: 16,
      padding: '10px 12px',
      background: '#111',
      color: '#fff',
      borderRadius: 8,
      zIndex: 9999,
      maxWidth: 360,
      wordBreak: 'break-word',
    }}>
      {text}
    </div>
  );
}

function Dialog({ open, title, error, loading, onCancel, onConfirm }) {
  if (!open) return null;

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      background: 'rgba(0,0,0,0.35)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 9999,
      padding: 16,
    }}>
      <div style={{ width: 420, background: '#fff', borderRadius: 10, padding: 16 }}>
        <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 10 }}>
          Підтвердження видалення
        </div>

        <div style={{ marginBottom: 12 }}>
          Видалити книгу: <b>{title}</b> ?
        </div>

        {error ? (
          <div style={{
            marginBottom: 12,
            padding: 10,
            background: '#ffe8e8',
            border: '1px solid #ffb3b3',
            borderRadius: 8,
            color: '#9b0000',
          }}>
            {error}
          </div>
        ) : null}

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
          <button onClick={onCancel} disabled={loading} style={{ padding: '8px 12px' }}>
            Скасувати
          </button>
          <button onClick={onConfirm} disabled={loading} style={{ padding: '8px 12px' }}>
            {loading ? '...' : 'Видалити'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function BooksPage() {
  const navigate = useNavigate();
  const [sp, setSp] = useSearchParams();

  const page = Number(sp.get('page') || '0');
  const size = Number(sp.get('size') || '10');
  const genre = sp.get('genre') || '';
  const yearFrom = sp.get('yearFrom') ? Number(sp.get('yearFrom')) : null;
  const yearTo = sp.get('yearTo') ? Number(sp.get('yearTo')) : null;

  const [data, setData] = useState({ items: [], total: 0 });
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState('');

  const [toast, setToast] = useState('');
  const [dialog, setDialog] = useState({ open: false, id: null, title: '', error: '', loading: false });

  const totalPages = useMemo(() => {
    if (!data.total) return 1;
    return Math.max(1, Math.ceil(data.total / size));
  }, [data.total, size]);

  const canPrev = page > 0;
  const canNext = page + 1 < totalPages;

  function updateParams(next) {
    const p = new URLSearchParams(sp);
    Object.entries(next).forEach(([k, v]) => {
      if (v === '' || v === null || v === undefined) p.delete(k);
      else p.set(k, String(v));
    });
    setSp(p);
  }

  async function loadList() {
    setLoading(true);
    setLoadError('');
    try {
      const res = await fetchBooksList({ page, size, genre, yearFrom, yearTo });
      setData({
        items: res.items || [],
        total: res.total ?? 0,
      });
    } catch (e) {
      setLoadError(e?.message || 'Помилка завантаження');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadList();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, size, genre, yearFrom, yearTo]);

  function openDetails(id) {
    const qs = sp.toString();
    navigate(qs ? `/books/${id}?${qs}` : `/books/${id}`);
  }

  function openCreate() {
    const qs = sp.toString();
    navigate(qs ? `/books/new?${qs}` : `/books/new`);
  }

  function openDelete(b) {
    setDialog({ open: true, id: b.id, title: b.title || `#${b.id}`, error: '', loading: false });
  }

  async function confirmDelete() {
    setDialog(prev => ({ ...prev, loading: true, error: '' }));
    try {
      await deleteBook(dialog.id);
      setDialog({ open: false, id: null, title: '', error: '', loading: false });
      setToast('Книгу успішно видалено');
      await loadList();
    } catch (e) {
      setDialog(prev => ({ ...prev, loading: false, error: e?.message || 'Помилка видалення' }));
    }
  }

  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
        <h1 style={{ margin: 0 }}>Books</h1>
        <button onClick={openCreate} style={{ padding: '8px 12px' }}>Додати сутність</button>
      </div>

      <div style={{ marginTop: 16, padding: 12, border: '1px solid #ddd', borderRadius: 10 }}>
        <div style={{ fontWeight: 700, marginBottom: 10 }}>Фільтр</div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <input
            value={genre}
            onChange={(e) => updateParams({ genre: e.target.value, page: 0 })}
            placeholder="Genre (наприклад Fantasy)"
            style={{ padding: 8, minWidth: 220 }}
          />
          <input
            value={yearFrom ?? ''}
            onChange={(e) => updateParams({ yearFrom: e.target.value, page: 0 })}
            placeholder="Year from"
            style={{ padding: 8, width: 140 }}
          />
          <input
            value={yearTo ?? ''}
            onChange={(e) => updateParams({ yearTo: e.target.value, page: 0 })}
            placeholder="Year to"
            style={{ padding: 8, width: 140 }}
          />
          <select
            value={String(size)}
            onChange={(e) => updateParams({ size: Number(e.target.value), page: 0 })}
            style={{ padding: 8 }}
          >
            <option value="5">5</option>
            <option value="10">10</option>
            <option value="20">20</option>
          </select>
          <button
            onClick={() => setSp(new URLSearchParams({ page: '0', size: String(size) }))}
            style={{ padding: '8px 12px' }}
          >
            Скинути
          </button>
        </div>
      </div>

      {loadError ? <div style={{ marginTop: 12, color: '#b00020' }}>{loadError}</div> : null}

      <div style={{ marginTop: 16, border: '1px solid #ddd', borderRadius: 10, overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: 12 }}>Завантаження...</div>
        ) : (
          <div>
            {(data.items || []).map((b) => (
              <div
                key={b.id}
                onClick={() => openDetails(b.id)}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: 12,
                  padding: 12,
                  borderTop: '1px solid #eee',
                  cursor: 'pointer',
                }}
                onMouseEnter={(e) => {
                  const btn = e.currentTarget.querySelector('[data-trash]');
                  if (btn) btn.style.opacity = '1';
                }}
                onMouseLeave={(e) => {
                  const btn = e.currentTarget.querySelector('[data-trash]');
                  if (btn) btn.style.opacity = '0';
                }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <div style={{ fontWeight: 700 }}>{b.title || `#${b.id}`}</div>

                  {/* FIX: author + year are always visible and not "lost" on narrow screens */}
                  <div style={{ opacity: 0.85, lineHeight: 1.3 }}>
                    <div>{`Автор: ${b.authorName || '-'}`}</div>
                    <div>{b.yearPublished ? `Рік: ${b.yearPublished}` : ''}</div>
                  </div>
                </div>

                <button
                  data-trash
                  onClick={(e) => {
                    e.stopPropagation();
                    openDelete(b);
                  }}
                  style={{ opacity: 0, transition: 'opacity 120ms', padding: '6px 10px' }}
                  title="Видалити"
                >
                  🗑
                </button>
              </div>
            ))}

            {!data.items?.length && !loading ? (
              <div style={{ padding: 12 }}>Нічого не знайдено</div>
            ) : null}
          </div>
        )}
      </div>

      <div style={{ marginTop: 14, display: 'flex', alignItems: 'center', gap: 10 }}>
        <button disabled={!canPrev} onClick={() => updateParams({ page: page - 1 })} style={{ padding: '8px 12px' }}>
          Prev
        </button>
        <div>
          Page {page + 1} / {totalPages}
        </div>
        <button disabled={!canNext} onClick={() => updateParams({ page: page + 1 })} style={{ padding: '8px 12px' }}>
          Next
        </button>
      </div>

      <Dialog
        open={dialog.open}
        title={dialog.title}
        error={dialog.error}
        loading={dialog.loading}
        onCancel={() => setDialog({ open: false, id: null, title: '', error: '', loading: false })}
        onConfirm={confirmDelete}
      />

      <Toast text={toast} onClose={() => setToast('')} />
    </div>
  );
}
