import Container from '../../shared/components/Container/Container.jsx';
import { usePhotos } from '../../hooks/usePhotos.js';
import Header from '../Header/Header.jsx';
import PhotoGrid from '../PhotoGrid/PhotoGrid.jsx';
import { ErrorMessage, LoadingMessage } from '../StatusMessage/StatusMessage.jsx';
import css from './App.module.css';

export default function App() {
  const { status, photos } = usePhotos();

  return (
    <>
      <Header />
      <main className={css.main}>
        <Container>
          {status === 'loading' && <LoadingMessage />}
          {status === 'error' && <ErrorMessage />}
          {status === 'success' && <PhotoGrid photos={photos} />}
        </Container>
      </main>
    </>
  );
}
