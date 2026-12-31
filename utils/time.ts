/** 초를 '분:초'로 바꾼다. 예: 75 → 01:15 */
export function formatSeconds(seconds: number) {
  const minutes = String(Math.floor(seconds / 60)).padStart(2, '0');
  return `${minutes}:${String(seconds % 60).padStart(2, '0')}`;
}
