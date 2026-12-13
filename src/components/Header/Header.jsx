import Container from '../../shared/components/Container/Container.jsx';
import ThemeToggle from '../ThemeToggle/ThemeToggle.jsx';
import css from './Header.module.css';

export default function Header() {
  return (
    <header className={css.header}>
      <Container>
        <div className={css.top}>
          <h1 className="pageTitle">Botanika</h1>
          <ThemeToggle />
        </div>
        <p className={`pageSubtitle ${css.subtitle}`}>A catalog of botanical photos</p>
      </Container>
    </header>
  );
}
