import { useRef, useState } from 'react';
import PhotoCard from '../PhotoCard/PhotoCard.jsx';
import PhotoDetails from '../PhotoDetails/PhotoDetails.jsx';
import css from './PhotoGrid.module.css';

export default function PhotoGrid({ photos }) {
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const triggerRef = useRef(null);

  const handleOpen = (photo, trigger) => {
    triggerRef.current = trigger;
    setSelectedPhoto(photo);
  };

  const handleClose = () => {
    setSelectedPhoto(null);
    triggerRef.current?.focus();
  };

  return (
    <>
      <ul className={css.grid}>
        {photos.map((photo) => (
          <li key={photo.id}>
            <PhotoCard photo={photo} onOpen={handleOpen} />
          </li>
        ))}
      </ul>
      {selectedPhoto && <PhotoDetails photo={selectedPhoto} onClose={handleClose} />}
    </>
  );
}
