import { useEffect, useId, useRef } from 'react';
import { getDetails } from '../../lib/details.js';
import { UNSPLASH_URL, withUtm } from '../../lib/unsplashLinks.js';
import css from './PhotoDetails.module.css';

export default function PhotoDetails({ photo, onClose }) {
  const dialogRef = useRef(null);
  const pressStartedOnBackdrop = useRef(false);
  const titleId = useId();
  const { title, titleKind, description } = getDetails(photo);
  const titleClass = titleKind === 'name' ? 'captionName' : 'captionText';
  // With known proportions the photo box gets its size before the image loads:
  // the color placeholder shows, and the modal does not grow when the photo arrives.
  const hasSize = photo.width > 0 && photo.height > 0;

  // No cleanup that calls close(): in StrictMode it would fire a 'close' event and unmount the modal.
  // When the component unmounts, the removed <dialog> leaves the top layer by itself.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog.open) dialog.showModal();
  }, []);

  const close = () => dialogRef.current.close();

  // The dialog has no padding and .content fills it, so only the backdrop targets the <dialog> itself.
  // Both the press and the release must happen there: a text selection dragged outside does not close it.
  const handlePointerDown = (event) => {
    pressStartedOnBackdrop.current = event.target === dialogRef.current;
  };

  const handleClick = (event) => {
    if (pressStartedOnBackdrop.current && event.target === dialogRef.current) close();
    pressStartedOnBackdrop.current = false;
  };

  return (
    <dialog
      ref={dialogRef}
      className={css.dialog}
      aria-labelledby={titleId}
      onClose={onClose}
      onPointerDown={handlePointerDown}
      onClick={handleClick}
    >
      <div className={css.content}>
        <div className={css.toolbar}>
          <button type="button" className={css.close} onClick={close} autoFocus>
            Close
          </button>
        </div>
        <div className={css.media}>
          <img
            className={hasSize ? `${css.image} ${css.sized}` : css.image}
            src={photo.urls.regular}
            width={photo.width}
            height={photo.height}
            alt={photo.altDescription || title}
            style={{
              backgroundColor: photo.color ?? undefined,
              '--ratio': hasSize ? photo.width / photo.height : undefined,
            }}
          />
        </div>
        <div className={css.body}>
          <h2 id={titleId} className={titleClass}>
            {title}
          </h2>
          {description && <p className={css.description}>{description}</p>}
          <p className={`creditText ${css.credit}`}>
            <span className={css.author}>
              Photo by{' '}
              <a
                className={css.link}
                href={withUtm(photo.photographer.profileUrl)}
                target="_blank"
                rel="noopener noreferrer"
              >
                {photo.photographer.name}
              </a>
            </span>{' '}
            <a
              className={`${css.link} ${css.source}`}
              href={UNSPLASH_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              Unsplash
            </a>
          </p>
        </div>
      </div>
    </dialog>
  );
}
