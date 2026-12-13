import Container from '../../shared/components/Container/Container.jsx';
import css from './Header.module.css';

export default function Header() {
  return (
    <header className={css.header}>
      <Container>
        <h1 className="pageTitle">Botanika</h1>
        <p className={`pageSubtitle ${css.subtitle}`}>A catalog of botanical photos</p>
      </Container>
    </header>
  );
}
