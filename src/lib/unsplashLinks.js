const UTM = 'utm_source=botanika&utm_medium=referral';

export const UNSPLASH_URL = `https://unsplash.com/?${UTM}`;

export function withUtm(url) {
  const separator = url.includes('?') ? '&' : '?';
  return `${url}${separator}${UTM}`;
}
