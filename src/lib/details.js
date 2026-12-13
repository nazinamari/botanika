import { getCaption, sentenceCase } from './caption.js';

// Lower case, single spaces, no final period: "Red rose." and "red  rose" are the same text.
function normalize(text) {
  return text.toLowerCase().replace(/\s+/g, ' ').replace(/[.\s]+$/, '').trim();
}

// Returns { title, titleKind, description } for the details modal.
// description is the first non-empty text (description, then altDescription) that differs
// from the title; null when there is no such text.
export function getDetails(photo) {
  const caption = getCaption(photo);
  const title = normalize(caption.text);
  const text = [photo.description, photo.altDescription]
    .map((value) => value?.trim() || '')
    .find((value) => value && normalize(value) !== title);
  const description = text ? sentenceCase(text) : null;

  return { title: caption.text, titleKind: caption.kind, description };
}
