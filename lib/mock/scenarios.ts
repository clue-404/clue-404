/** 서버 연동 전까지 쓰는 시나리오 목록 목업 */

export interface ScenarioSummary {
  id: string;
  title: string;
  logline: string;
  players: number;
  turns: number;
  minutes: number;
}

export const mockScenarioList: ScenarioSummary[] = [
  {
    id: 'blackwood',
    title: '블랙우드 저택 살인 사건',
    logline: '폭우로 길이 끊긴 밤, 저택 주인이 서재에서 숨진 채 발견됐다.',
    players: 5,
    turns: 3,
    minutes: 90,
  },
  {
    id: 'lighthouse',
    title: '해무 속 등대',
    logline: '안개가 걷히자 등대지기가 사라져 있었다. 섬에 남은 사람은 넷.',
    players: 4,
    turns: 3,
    minutes: 60,
  },
];
