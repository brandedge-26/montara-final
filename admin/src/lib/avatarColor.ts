const AVATAR_COLORS = [
  "#225355", // teal
  "#a9814a", // brass
  "#8c7259", // taupe
  "#6b4a42", // terracotta
  "#4a5a3a", // olive
  "#5c4a6e", // plum
];

export function getAvatarColor(id: string): string {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  }
  return AVATAR_COLORS[hash % AVATAR_COLORS.length];
}
