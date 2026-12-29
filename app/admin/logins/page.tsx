import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { fetchRecentLoginEvents } from "@/lib/data";
import { optionsLocaleString } from "@/lib/definitions";
import { summarizeUserAgent } from "@/lib/user-agent";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export const metadata: Metadata = { title: "ログイン履歴" };

export default async function Page() {
  // メールアドレスや IP を表示するため、レイアウトのガードに加えてここでも確認する
  // （レイアウトはページ単体の RSC リクエストで再実行されないことがある）。
  const session = await auth();
  if (!session?.user) redirect("/login");

  const loginEvents = await fetchRecentLoginEvents(20);

  return (
    <div className="flex flex-col container mx-auto py-10 gap-8">
      <h1 className="text-2xl font-bold">ログイン履歴（直近 20 件）</h1>
      {loginEvents.length === 0 ? (
        <p className="text-sm text-muted-foreground">まだ記録がありません。</p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>日時</TableHead>
              <TableHead>アカウント</TableHead>
              <TableHead>IP</TableHead>
              <TableHead>国</TableHead>
              <TableHead>デバイス</TableHead>
              <TableHead>結果</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loginEvents.map((event) => (
              <TableRow key={event.id}>
                <TableCell>
                  {new Date(event.created_at).toLocaleString(
                    "ja-JP",
                    optionsLocaleString,
                  )}
                </TableCell>
                <TableCell className="font-medium">{event.email}</TableCell>
                <TableCell>{event.ip ?? "不明"}</TableCell>
                <TableCell>{event.country ?? "不明"}</TableCell>
                <TableCell>{summarizeUserAgent(event.user_agent)}</TableCell>
                <TableCell>
                  <span
                    className={
                      event.success
                        ? "inline-flex items-center rounded-full bg-green-600/10 px-2 py-0.5 text-xs font-medium text-green-700 dark:text-green-400"
                        : "inline-flex items-center rounded-full bg-destructive/10 px-2 py-0.5 text-xs font-medium text-destructive"
                    }
                  >
                    {event.success ? "成功" : "失敗"}
                  </span>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
}
