/** 이름 뒤에 와/과를 붙인다. 한글로 끝나지 않으면 '와'를 쓴다. 예: 지연과, 민수와 */
export function withAnd(name: string) {
  const code = name.charCodeAt(name.length - 1) - 0xac00;
  const hasFinalConsonant = code >= 0 && code <= 11171 && code % 28 !== 0;
  return `${name}${hasFinalConsonant ? '과' : '와'}`;
}
