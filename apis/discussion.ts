import type { SupabaseClient } from '@supabase/supabase-js';
import { createClient } from '@/lib/supabase/client';
import type { Dashboard, DashboardItemChanges, DashboardLink, Database, Discussion } from '@/types';

type Client = SupabaseClient<Database>;

/** 지금 토론 상태. 토론이 시작된 적이 없으면 null. */
export async function getDiscussion(supabase: Client, code: string) {
  const { data, error } = await supabase.rpc('get_discussion', { p_code: code });
  if (error) throw error;
  // DB 함수가 jsonb로 돌려줘서 타입이 자동으로 나오지 않는다. 모양은 함수와 같이 고친다.
  return data as unknown as Discussion | null;
}

/** 한 사람의 대시보드. 남의 것은 모두에게 보이기로 한 것만 온다. */
export async function getDashboard(supabase: Client, code: string, userId: string) {
  const { data, error } = await supabase.rpc('get_dashboard', {
    p_code: code,
    p_user_id: userId,
  });
  if (error) throw error;
  return data as unknown as Dashboard;
}

/** 내 차례를 일찍 끝내고 다음 사람에게 넘긴다. */
export async function endMyTurn({ code }: { code: string }) {
  const { error } = await createClient().rpc('end_my_turn', { p_code: code });
  if (error) throw error;
}

/** 토론 화면을 보고 있다고 알린다. 신호가 30초 동안 없으면 접속이 끊긴 것으로 본다. */
export async function stayInDiscussion(code: string) {
  const { error } = await createClient().rpc('stay_in_discussion', { p_code: code });
  if (error) throw error;
}

/** 접속이 끊긴 발언자를 건너뛰는 데 찬성하거나 찬성을 거둔다. */
export async function voteSkipSpeaker({
  code,
  speakerId,
  agree,
}: {
  code: string;
  speakerId: string;
  agree: boolean;
}) {
  const { error } = await createClient().rpc('vote_skip_speaker', {
    p_code: code,
    p_speaker_id: speakerId,
    p_agree: agree,
  });
  if (error) throw error;
}

/** 추가 토론에 찬성하거나 반대한다. */
export async function voteMoreDiscussion({ code, agree }: { code: string; agree: boolean }) {
  const { error } = await createClient().rpc('vote_more_discussion', {
    p_code: code,
    p_agree: agree,
  });
  if (error) throw error;
}

/** 내 대시보드에 카드나 메모를 올린다. 처음에는 나만 볼 수 있다. */
export async function addDashboardItem({
  roomId,
  x,
  y,
  ...content
}: { roomId: string; x: number; y: number } & ({ clueId: string } | { note: string })) {
  const { error } = await createClient()
    .from('dashboard_items')
    .insert({
      room_id: roomId,
      x,
      y,
      ...('clueId' in content ? { clue_id: content.clueId } : { note: content.note }),
    });
  if (error) throw error;
}

export async function updateDashboardItem({
  id,
  changes: { isPublic, ...position },
}: {
  id: string;
  changes: DashboardItemChanges;
}) {
  const { error } = await createClient()
    .from('dashboard_items')
    .update({ ...position, ...(isPublic === undefined ? {} : { is_public: isPublic }) })
    .eq('id', id);
  if (error) throw error;
}

/** 대시보드에서 치운다. 카드는 내 손에 그대로 남는다. */
export async function removeDashboardItem({ id }: { id: string }) {
  const { error } = await createClient().from('dashboard_items').delete().eq('id', id);
  if (error) throw error;
}

export async function addDashboardLink({
  roomId,
  fromId,
  toId,
}: { roomId: string } & DashboardLink) {
  // 같은 두 장을 방향만 바꿔 두 번 잇지 않도록 작은 id를 앞에 둔다.
  const [from, to] = [fromId, toId].sort();
  const { error } = await createClient()
    .from('dashboard_links')
    .insert({ room_id: roomId, from_id: from, to_id: to });
  if (error) throw error;
}

export async function removeDashboardLink({ fromId, toId }: DashboardLink) {
  const { error } = await createClient()
    .from('dashboard_links')
    .delete()
    .eq('from_id', fromId)
    .eq('to_id', toId);
  if (error) throw error;
}
