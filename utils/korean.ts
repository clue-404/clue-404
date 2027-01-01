function hasFinalConsonant(name: string) {
  const code = name.charCodeAt(name.length - 1) - 0xac00;
  return code >= 0 && code <= 11171 && code % 28 !== 0;
}

/** 이름 뒤에 와/과를 붙인다. 한글로 끝나지 않으면 '와'를 쓴다. 예: 지연과, 민수와 */
export const withAnd = (name: string) => `${name}${hasFinalConsonant(name) ? '과' : '와'}`;

/** 이름 뒤에 이/가를 붙인다. 한글로 끝나지 않으면 '가'를 쓴다. 예: 지연이, 민수가 */
export const withSubject = (name: string) => `${name}${hasFinalConsonant(name) ? '이' : '가'}`;
