import { http } from './http';

export async function fetchBooksList({ page, size, genre, yearFrom, yearTo }) {
  const { data } = await http.post('/api/books/_list', {
    genre: genre || null,
    yearFrom: yearFrom ?? null,
    yearTo: yearTo ?? null,
    page,
    size,
  });
  return data;
}

export async function fetchBook(id) {
  const { data } = await http.get(`/api/books/${id}`);
  return data;
}

export async function createBook(payload) {
  const { data } = await http.post('/api/books', payload);
  return data;
}

export async function updateBook(id, payload) {
  const { data } = await http.put(`/api/books/${id}`, payload);
  return data;
}

export async function deleteBook(id) {
  await http.delete(`/api/books/${id}`);
}
