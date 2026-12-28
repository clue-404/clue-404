export interface LobbyParticipant {
  id: string;
  nickname: string;
  characterId: string | null;
  ready: boolean;
  isHost: boolean;
}
