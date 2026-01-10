import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { createBook, fetchBook, updateBook } from '../../api/books';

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

export default function BookDetailsPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [searchParams] = useSearchParams();

  const isCreate = useMemo(() => !id, [id]);

  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState(isCreate ? 'edit' : 'view'); // view | edit
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const [original, setOriginal] = useState(null);
  const [form, setForm] = useState({
    title: '',
    genre: '',
    yearPublished: '',
    authorId: '',
  });

  const backUrl = useMemo(() => {
    const q = searchParams.toString();
    return q ? `/books?${q}` : '/books';
  }, [searchParams]);

  useEffect(() => {
    setMode(isCreate ? 'edit' : 'view');
  }, [isCreate]);

  useEffect(() => {
    if (isCreate) {
      setOriginal(null);
      setForm({
        title: '',
        genre: '',
        yearPublished: '',
        authorId: '',
      });
      return;
    }

    setLoading(true);
    setError('');

    fetchBook(id)
      .then((b) => {
        setOriginal(b);
        setForm({
          title: b?.title ?? '',
          genre: b?.genre ?? '',
          yearPublished: b?.yearPublished ?? '',
          authorId: b?.author?.id ?? '',
        });
      })
      .catch((e) => {
        setError(e?.message || 'Failed to load book');
      })
      .finally(() => setLoading(false));
  }, [id, isCreate]);

  function validate(values) {
    const errs = {};
    if (!values.title || values.title.trim().length < 2) errs.title = 'Min 2 chars';
    if (!values.genre || values.genre.trim().length < 2) errs.genre = 'Min 2 chars';

    const year = Number(values.yearPublished);
    if (!Number.isFinite(year) || year < 1400 || year > 2100) errs.yearPublished = '1400..2100';

    if (values.authorId !== '' && !Number.isFinite(Number(values.authorId))) {
      errs.authorId = 'Must be number';
    }

    return errs;
  }

  const [fieldErrors, setFieldErrors] = useState({});

  const headerTitle = isCreate ? 'New Book' : `Book #${id}`;
  const isEdit = mode === 'edit';

  async function onSave() {
    const errs = validate(form);
    setFieldErrors(errs);
    if (Object.keys(errs).length) return;

    setLoading(true);
    setError('');

    const payload = {
      title: form.title.trim(),
      genre: form.genre.trim(),
      yearPublished: Number(form.yearPublished),
      authorId: form.authorId === '' ? null : Number(form.authorId),
    };

    try {
      if (isCreate) {
        const created = await createBook(payload);
        setToast('Created successfully');
        navigate(`${backUrl}`, { replace: true });
        navigate(`/books/${created.id}?${searchParams.toString()}`);
      } else {
        const updated = await updateBook(id, payload);
        setOriginal(updated);
        setMode('view');
        setToast('Saved successfully');
      }
    } catch (e) {
      setError(e?.response?.data?.message || e?.message || 'Save failed');
    } finally {
      setLoading(false);
    }
  }

  function onCancel() {
    setError('');
    setFieldErrors({});
    if (isCreate) {
      navigate(backUrl);
      return;
    }
    setForm({
      title: original?.title ?? '',
      genre: original?.genre ?? '',
      yearPublished: original?.yearPublished ?? '',
      authorId: original?.author?.id ?? '',
    });
    setMode('view');
  }

  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center' }}>
        <h1 style={{ margin: 0 }}>{headerTitle}</h1>

        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={() => navigate(backUrl)}>Назад</button>
          {!isCreate && mode === 'view' && (
            <button onClick={() => setMode('edit')}>✏️</button>
          )}
        </div>
      </div>

      {error && <div style={{ color: 'crimson', marginTop: 8 }}>{error}</div>}
      {loading && <div style={{ marginTop: 8 }}>Loading...</div>}

      <div style={{ marginTop: 16, maxWidth: 560 }}>
        <div style={{ marginBottom: 14 }}>
          <div style={{ fontWeight: 700, marginBottom: 6 }}>Title</div>
          {isEdit ? (
            <>
              <input
                value={form.title}
                onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                style={{ width: '100%', padding: 10, border: fieldErrors.title ? '1px solid crimson' : '1px solid #ccc', borderRadius: 6 }}
              />
              {fieldErrors.title && <div style={{ color: 'crimson', fontSize: 12 }}>{fieldErrors.title}</div>}
            </>
          ) : (
            <div>{original?.title ?? '-'}</div>
          )}
        </div>

        <div style={{ marginBottom: 14 }}>
          <div style={{ fontWeight: 700, marginBottom: 6 }}>Genre</div>
          {isEdit ? (
            <>
              <input
                value={form.genre}
                onChange={(e) => setForm((p) => ({ ...p, genre: e.target.value }))}
                style={{ width: '100%', padding: 10, border: fieldErrors.genre ? '1px solid crimson' : '1px solid #ccc', borderRadius: 6 }}
              />
              {fieldErrors.genre && <div style={{ color: 'crimson', fontSize: 12 }}>{fieldErrors.genre}</div>}
            </>
          ) : (
            <div>{original?.genre ?? '-'}</div>
          )}
        </div>

        <div style={{ marginBottom: 14 }}>
          <div style={{ fontWeight: 700, marginBottom: 6 }}>Year Published</div>
          {isEdit ? (
            <>
              <input
                value={form.yearPublished}
                onChange={(e) => setForm((p) => ({ ...p, yearPublished: e.target.value }))}
                style={{ width: '100%', padding: 10, border: fieldErrors.yearPublished ? '1px solid crimson' : '1px solid #ccc', borderRadius: 6 }}
              />
              {fieldErrors.yearPublished && <div style={{ color: 'crimson', fontSize: 12 }}>{fieldErrors.yearPublished}</div>}
            </>
          ) : (
            <div>{original?.yearPublished ?? '-'}</div>
          )}
        </div>

        <div style={{ marginBottom: 14 }}>
          <div style={{ fontWeight: 700, marginBottom: 6 }}>Author ID</div>
          {isEdit ? (
            <>
              <input
                value={form.authorId}
                onChange={(e) => setForm((p) => ({ ...p, authorId: e.target.value }))}
                style={{ width: '100%', padding: 10, border: fieldErrors.authorId ? '1px solid crimson' : '1px solid #ccc', borderRadius: 6 }}
              />
              {fieldErrors.authorId && <div style={{ color: 'crimson', fontSize: 12 }}>{fieldErrors.authorId}</div>}
            </>
          ) : (
            <div>{original?.author?.id ?? '-'}</div>
          )}
        </div>

        {isEdit && (
          <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
            <button disabled={loading} onClick={onSave}>
              {isCreate ? 'Створити' : 'Зберегти'}
            </button>
            <button disabled={loading} onClick={onCancel}>
              Скасувати
            </button>
          </div>
        )}
      </div>

      <Toast text={toast} onClose={() => setToast('')} />
    </div>
  );
}
