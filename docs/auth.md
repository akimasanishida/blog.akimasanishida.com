# 認証

> 事実は code が source of truth: [`auth.ts`](../auth.ts) / [`auth.config.ts`](../auth.config.ts) / [`app/api/auth/[...nextauth]/route.ts`](../app/api/auth/%5B...nextauth%5D/route.ts) / [`app/admin/layout.tsx`](../app/admin/layout.tsx)。

## 概要

- **next-auth v5（beta）** の Credentials プロバイダによるメール+パスワード認証。
- パスワードは **bcryptjs** でハッシュ照合（`bcrypt.compare`。Workers でネイティブ bcrypt が動かないため純 JS の bcryptjs を使用。ハッシュは互換）。
- 保護対象は **`/admin/*` のみ**。それ以外は公開（[decisions/0002](./decisions/0002-auth-admin-only.md)）。

## フロー

1. ユーザーが [`app/login/page.tsx`](../app/login/page.tsx) でフォーム送信。
2. Server Action [`authenticate()`](../lib/actions.ts)（`"use server"`）が `signIn("credentials", formData)` を呼ぶ。
3. [`auth.ts`](../auth.ts) の `authorize`:
   - 入力を **zod** で検証（`email` 形式・`password` 6 文字以上）。
   - `getUser(email)` で users を 1 件取得 → `bcryptjs.compare` で照合。一致すれば User を返す。
   - 成否を `login_events` に記録する（下記「ログイン履歴」）。
4. 失敗時は `authenticate()` が日本語エラーメッセージを返す（`CredentialsSignin` 等）。

> next-auth の API（`/api/auth/*`：`callback/credentials`・`session`・`csrf` 等）は
> [`app/api/auth/[...nextauth]/route.ts`](../app/api/auth/%5B...nextauth%5D/route.ts) が
> `auth.ts` の `handlers` をマウントして提供する。Credentials のサインインはこの
> `callback/credentials` を叩くため必須（無いと 404）。

## 認可（レイアウトガード）

- [`app/admin/layout.tsx`](../app/admin/layout.tsx) が `auth()` でセッションを確認し、未ログインなら `/login` へ `redirect()`。`/admin/*` 全体がこのレイアウト配下なので一括保護される。
- Server Actions（[`lib/post-actions.ts`](../lib/post-actions.ts)）でも `auth()` を確認し多層防御。
- ミドルウェア（Next.js 16 の `proxy.ts`）は使わない: OpenNext/Cloudflare が Node.js ランタイムの proxy を未サポートのため（[infrastructure.md](./infrastructure.md)）。`auth.config.ts` は `pages.signIn` の定義のみ。

## ログイン履歴

- `authorize` がログイン試行（成功・失敗の両方）を `login_events` に記録し、[`/admin/logins`](../app/admin/logins/page.tsx) に直近 20 件を表示する。
- 記録は best-effort。失敗してもログイン処理は止めない。
- zod 検証を通らない試行（メール形式でない・パスワード 6 文字未満）は記録しない。失敗が履歴に無いことは、攻撃が無かった証拠にはならない。
- IP・国・User-Agent は Cloudflare のヘッダ等から取得する。IP は詐称できない `cf-connecting-ip` のみを使い、無ければ「不明」と表示する。
- 保存期間は 90 日。記録時に古い行を削除する（[`lib/data.ts`](../lib/data.ts) の `recordLoginEvent`）。

## 注意・既知の負債

- ログインにレート制限・ロックアウトが無い。ログイン履歴は可視化であり、総当たり対策ではない（[roadmap.md](./roadmap.md)）。

- next-auth は **v5 beta** に固定（破壊的変更に注意）。
- 認証関連の DB アクセスは [`auth.ts`](../auth.ts) 内に直書き（`getUser`）。テスト未整備。
- シードの初期管理者は `admin@example.com` / `password`（[`scripts/seed.ts`](../scripts/seed.ts)、開発用）。本番では必ず変更すること。
