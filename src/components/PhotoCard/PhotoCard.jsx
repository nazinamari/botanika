import { getCaption } from '../../lib/caption.js';
import { UNSPLASH_URL, withUtm } from '../../lib/unsplashLinks.js';
import css from './PhotoCard.module.css';

export default function PhotoCard({ photo, onOpen }) {
  const caption = getCaption(photo);
  const captionClass = caption.kind === 'name' ? 'captionName' : 'captionText';

  return (
    <article className={css.card}>
      <img
        className={css.image}
        src={photo.urls.small}
        srcSet={`${photo.urls.small} 400w, ${photo.urls.regular} 1080w`}
        sizes="(min-width: 1440px) 384px, (min-width: 744px) 50vw, 100vw"
        width={photo.width}
        height={photo.height}
        loading="lazy"
        alt={photo.altDescription || caption.text}
        style={{ backgroundColor: photo.color ?? undefined }}
      />
      <div className={css.body}>
        <h2 className={captionClass}>
          {/* Its ::after layer covers the whole card, so a click on the photo opens the details too.
              The clamp is on the inner span: a button is its own layout box, so a clamp on h2 misses its lines. */}
          <button
            type="button"
            className={css.trigger}
            onClick={(event) => onOpen(photo, event.currentTarget)}
          >
            <span className={css.caption}>{caption.text}</span>
          </button>
        </h2>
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
    </article>
  );
}
