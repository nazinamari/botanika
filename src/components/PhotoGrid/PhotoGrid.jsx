import PhotoCard from '../PhotoCard/PhotoCard.jsx';
import css from './PhotoGrid.module.css';

export default function PhotoGrid({ photos }) {
  return (
    <ul className={css.grid}>
      {photos.map((photo) => (
        <li key={photo.id}>
          <PhotoCard photo={photo} />
        </li>
      ))}
    </ul>
  );
}
