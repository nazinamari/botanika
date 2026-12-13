import { useState } from 'react';
import Container from '../../shared/components/Container/Container.jsx';
import { usePhotos } from '../../hooks/usePhotos.js';
import { getNextSearch, INITIAL_SEARCH } from '../../lib/search.js';
import Header from '../Header/Header.jsx';
import PhotoGrid from '../PhotoGrid/PhotoGrid.jsx';
import SearchPanel from '../SearchPanel/SearchPanel.jsx';
import {
  EmptyMessage,
  ErrorMessage,
  InvalidSearchMessage,
  LoadingMessage,
} from '../StatusMessage/StatusMessage.jsx';
import css from './App.module.css';

export default function App() {
  const [search, setSearch] = useState(INITIAL_SEARCH);
  const { status, photos } = usePhotos(search);

  const handleSearch = (next) => {
    setSearch((current) => getNextSearch(current, next, status));
  };

  return (
    <>
      <Header />
      <main className={css.main}>
        <Container>
          <SearchPanel color={search.color} category={search.category} onSearch={handleSearch} />
          {status === 'loading' && <LoadingMessage />}
          {status === 'error' && <ErrorMessage />}
          {status === 'invalid' && <InvalidSearchMessage />}
          {status === 'success' && photos.length === 0 && <EmptyMessage />}
          {status === 'success' && photos.length > 0 && <PhotoGrid photos={photos} />}
        </Container>
      </main>
    </>
  );
}
