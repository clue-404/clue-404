/** 방 코드는 DB 함수 create_room이 만든다. 여기서는 입력 형식만 검사한다. */
export const ROOM_CODE_LENGTH = 4;
export const ROOM_CODE_PATTERN = /^[A-Z0-9]{4}$/;

export const NICKNAME_MIN_LENGTH = 2;
export const NICKNAME_MAX_LENGTH = 10;
