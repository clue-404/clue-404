const timeFormat = new Intl.DateTimeFormat('ko-KR', {
  // 서버와 브라우저가 같은 글자를 그리도록 시간대를 고정한다.
  timeZone: 'Asia/Seoul',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

/** ISO 시각을 한국 시간 '21:05' 형식으로 바꾼다. */
export function formatTime(iso: string) {
  return timeFormat.format(new Date(iso));
}
