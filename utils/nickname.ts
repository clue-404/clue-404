import { NICKNAME_MAX_LENGTH, NICKNAME_MIN_LENGTH } from '@/constants';

const STORAGE_KEY = 'mystery:nickname';

export function nicknameError(nickname: string) {
  const n = nickname.trim();
  if (!n) return '닉네임을 입력해요';
  if (n.length < NICKNAME_MIN_LENGTH || n.length > NICKNAME_MAX_LENGTH)
    return `닉네임은 ${NICKNAME_MIN_LENGTH}~${NICKNAME_MAX_LENGTH}자로 정해요`;
  return undefined;
}

/** 지난번에 쓴 닉네임. 다음 방에 들어갈 때 미리 채운다. */
export function loadNickname() {
  try {
    return localStorage.getItem(STORAGE_KEY) ?? '';
  } catch {
    return '';
  }
}

export function saveNickname(nickname: string) {
  try {
    localStorage.setItem(STORAGE_KEY, nickname);
  } catch {
    // 저장소를 쓸 수 없으면 기억하지 않는다.
  }
}
