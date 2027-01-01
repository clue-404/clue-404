/** 방 코드는 DB 함수 create_room이 만든다. 여기서는 입력 형식만 검사한다. */
export const ROOM_CODE_LENGTH = 4;
export const ROOM_CODE_PATTERN = /^[A-Z0-9]{4}$/;

export const NICKNAME_MIN_LENGTH = 2;
export const NICKNAME_MAX_LENGTH = 10;

/** 접속이 이 시간 넘게 끊기면 오프라인으로 보여준다. 새로고침할 때 깜빡이지 않게 한다. */
export const OFFLINE_DELAY_MS = 5000;
