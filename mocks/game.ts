/** 서버 연동 전까지 쓰는 게임 진행 목업 데이터 (블랙우드 저택 살인 사건) */

import type { GameCard, GameRoom, Round, RoundInfo } from '@/types';

export const intro = [
  '폭우로 다리가 끊긴 밤, 블랙우드 저택에는 여섯 사람이 남아 있었다.',
  '자정이 조금 지나 서재에서 비명이 들렸다. 문을 열고 들어간 사람들은 책상에 엎드린 저택의 주인 이현우를 발견했다. 그의 손에는 찢어진 편지 한 장이 쥐여 있었다.',
  '전화는 끊겼고, 아침까지 아무도 저택을 떠날 수 없다. 범인은 지금 이 저택 안에 있다.',
];

export const rooms: GameRoom[] = [
  { id: 'kitchen', name: '주방', kind: 'private' },
  { id: 'living', name: '거실', kind: 'private' },
  { id: 'study', name: '서재', kind: 'private' },
  { id: 'hall', name: '공유방', kind: 'shared' },
];

export const roundInfo: Record<Round, RoundInfo> = {
  1: {
    story: '사건이 알려지고 모두 거실에 모였다. 주방과 거실을 조사할 수 있다.',
    privateStory: '당신은 주방 찬장 위에서 낯선 약병을 본 기억이 있다.',
    openRoomIds: ['kitchen', 'living', 'hall'],
    cards: {
      kitchen: [
        {
          id: 'c1',
          code: 'E-01',
          title: '빈 약병',
          body: '수면제 라벨이 붙은 빈 병. 처방일은 사건 당일이다.',
          cost: 2,
          important: true,
        },
        {
          id: 'c2',
          code: 'E-02',
          title: '씻지 않은 컵',
          body: '싱크대에 컵 두 개가 남아 있다.',
          cost: 1,
          important: false,
        },
      ],
      living: [
        {
          id: 'c3',
          code: 'E-03',
          title: '멈춘 회중시계',
          body: '11시 42분에 멈춰 있다.',
          cost: 1,
          important: false,
        },
      ],
    },
  },
  2: {
    story:
      '새벽 1시, 저택의 전기가 나갔다. 불이 다시 들어왔을 때 서재 문이 열려 있었다. 서재를 조사할 수 있다.',
    privateStory: '정전 중에 당신은 계단 쪽에서 발소리를 들었다.',
    openRoomIds: ['kitchen', 'study', 'hall'],
    cards: {
      kitchen: [
        {
          id: 'c4',
          code: 'E-04',
          title: '젖은 장화',
          body: '뒷문 옆에 진흙 묻은 장화가 놓여 있다.',
          cost: 1,
          important: false,
        },
      ],
      study: [
        {
          id: 'c5',
          code: 'E-05',
          title: '찢어진 편지',
          body: '“자정에 온실에서”라는 문장만 남아 있다.',
          cost: 2,
          important: true,
        },
        {
          id: 'c6',
          code: 'E-06',
          title: '유언장 초안',
          body: '수정 날짜가 사건 전날로 되어 있다.',
          cost: 2,
          important: true,
        },
      ],
    },
  },
};

/** 토론 화면에서 보여줄 공유 카드판 */
export const sharedBoard: (GameCard & { sharedBy: string })[] = [
  { ...roundInfo[1].cards.kitchen[0], sharedBy: '윤태오' },
  { ...roundInfo[1].cards.living[0], sharedBy: '한서진' },
];

export const result = {
  culpritId: 'doctor',
  truth: [
    '범인은 주치의 강도윤이었다. 피해자가 유언장을 고쳐 자신에게 남기기로 한 병원 지원금을 끊으려 하자, 그날 처방한 수면제를 위스키에 섞었다.',
    '정전은 서재의 유언장 초안을 가져가기 위해 그가 일으킨 것이었다.',
  ],
  votes: { doctor: 3, brother: 1, gardener: 1 } as Record<string, number>,
};
