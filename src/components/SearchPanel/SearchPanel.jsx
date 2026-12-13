import { useId, useState } from 'react';
import { CATEGORY_OPTIONS, COLOR_OPTIONS } from '../../lib/searchOptions.js';
import css from './SearchPanel.module.css';

const MAX_TEXT_LENGTH = 80;

// The text is sent with Enter or the Search button.
// A color or category change sends a search at once, with the text that is in the field now.
export default function SearchPanel({ color, category, onSearch }) {
  const [text, setText] = useState('');
  const id = useId();
  const inputId = `${id}-text`;

  const handleSubmit = (event) => {
    event.preventDefault();
    onSearch({ text, color, category });
  };

  return (
    <section className={css.panel} aria-label="Search and filters">
      <form className={css.form} role="search" onSubmit={handleSubmit}>
        <label className="visuallyHidden" htmlFor={inputId}>
          Search plants
        </label>
        <input
          id={inputId}
          className={css.input}
          type="search"
          name="text"
          value={text}
          maxLength={MAX_TEXT_LENGTH}
          placeholder="Search by name or description"
          autoComplete="off"
          onChange={(event) => setText(event.target.value)}
        />
        <button className={css.button} type="submit">
          Search
        </button>
      </form>

      <fieldset className={css.fieldset}>
        <legend className={css.legend}>Category</legend>
        <div className={css.options}>
          {CATEGORY_OPTIONS.map((option) => (
            <label key={option.id || 'all'} className={css.pill}>
              <input
                className={css.radio}
                type="radio"
                name={`${id}-category`}
                value={option.id}
                checked={category === option.id}
                onChange={() => onSearch({ text, color, category: option.id })}
              />
              <span className={css.pillLabel}>{option.label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className={css.fieldset}>
        <legend className={css.legend}>Color</legend>
        <div className={css.options}>
          {COLOR_OPTIONS.map((option) => (
            <label key={option.id || 'any'} className={css.color}>
              <input
                className={css.radio}
                type="radio"
                name={`${id}-color`}
                value={option.id}
                checked={color === option.id}
                onChange={() => onSearch({ text, color: option.id, category })}
              />
              <span className={css.swatch} style={{ background: option.swatch }} aria-hidden="true" />
              <span className={css.colorLabel}>{option.label}</span>
            </label>
          ))}
        </div>
      </fieldset>
    </section>
  );
}
