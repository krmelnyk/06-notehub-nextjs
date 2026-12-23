'use client';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useDebouncedCallback } from 'use-debounce';
import { fetchNotes } from '@/lib/api';
import SearchBox from '@/components/SearchBox/SearchBox';
import Pagination from '@/components/Pagination/Pagination';
import NoteList from '@/components/NoteList/NoteList';
import Modal from '@/components/Modal/Modal';
import NoteForm from '@/components/NoteForm/NoteForm';
import css from './NotesPage.module.css';

export default function NotesClient() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const handleSearch = useDebouncedCallback((value: string) => {
    setSearch(value.trim());
    setPage(1);
  }, 400);
  const { data, isFetching } = useQuery({
    queryKey: ['notes', page, search],
    throwOnError: true,
    queryFn: () => fetchNotes({ page, search }),
  });
  function closeModal() {
    setIsOpen(false);
  }
  return (
    <main className={css.app}>
      <header className={css.toolbar}>
        <SearchBox onSearch={handleSearch} />
        {data && data.totalPages > 1 && (
          <Pagination
            page={page}
            totalPages={data.totalPages}
            onChange={setPage}
          />
        )}
        <button
          type="button"
          className={css.button}
          onClick={() => setIsOpen(true)}
        >
          Create note +
        </button>
      </header>
      {isFetching && <p role="status">Loading notes…</p>}
      {data && data.notes.length > 0 && (
        <NoteList
          notes={data.notes}
          onLastDelete={() => setPage(Math.max(1, page - 1))}
        />
      )}
      {data && !data.notes.length && !isFetching && (
        <p role="status">
          {search ? 'No matching notes.' : 'No notes yet.'}{' '}
          {page > 1 && <button onClick={() => setPage(1)}>First page</button>}
        </p>
      )}
      {isOpen && (
        <Modal onClose={closeModal}>
          <NoteForm
            onClose={closeModal}
            onCreated={() => {
              setPage(1);
              closeModal();
            }}
          />
        </Modal>
      )}
    </main>
  );
}
