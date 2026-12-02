const COLORS = [
  '#b5472a', '#3f7a5e', '#6b5b95', '#9a5f1a', '#2f6f8f',
  '#a0527c', '#5f7233', '#8a5a44', '#3d6b7a', '#8c3f4f',
];

export function avatarFor(name = '?') {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return { color: COLORS[h % COLORS.length], initial: name.trim()[0]?.toUpperCase() || '?' };
}