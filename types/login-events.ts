// ログイン試行の記録（成功・失敗の両方）。管理者ページ（/admin/logins）で直近を表示する。
// 記録は auth.ts の authorize() が best-effort（fail-open）で INSERT する。
export interface LoginEvent {
  id?: string;
  // ログインに使われた email（失敗時は存在しないアカウントの値もあり得る）。
  email: string;
  // 接続元 IP（Cloudflare の cf-connecting-ip 由来。取得できなければ null）。
  ip: string | null;
  // 接続元の国コード（cf-ipcountry 由来、例 "JP"。取得できなければ null）。
  country: string | null;
  // User-Agent 原文（表示時に summarizeUserAgent で要約する）。
  user_agent: string | null;
  // 認証に成功したか。
  success: boolean;
  // postgres は TIMESTAMPTZ を Date で返すため Date 型（表示時に toLocaleString で整形）。
  created_at: Date;
}
