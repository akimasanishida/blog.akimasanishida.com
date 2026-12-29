import NextAuth from "next-auth";
import { authConfig } from "./auth.config";
import Credentials from "next-auth/providers/credentials";
import { z } from "zod";
import type { User } from "@/types/users";
import bcrypt from "bcryptjs";
import { getSql } from "@/lib/db";
import { recordLoginEvent } from "@/lib/data";

async function getUser(email: string): Promise<User | undefined> {
  const sql = getSql();
  try {
    const user = await sql<User[]>`SELECT * FROM users WHERE email=${email}`;
    return user[0];
  } catch (error) {
    console.error("Failed to fetch user:", error);
    throw new Error("Failed to fetch user");
  }
}

// ログイン試行を記録する（成功・失敗の両方）。best-effort: 記録の失敗はログイン処理を止めない。
async function logLoginAttempt(
  email: string,
  success: boolean,
  request: Request,
): Promise<void> {
  try {
    // IP は Cloudflare がエッジで付与する cf-connecting-ip のみを信頼する（x-forwarded-for は
    // クライアントが詐称できる）。ローカル等でヘッダが無ければ null（表示は「不明」）。
    const { headers } = request;
    await recordLoginEvent({
      email,
      ip: headers.get("cf-connecting-ip") || null,
      country: headers.get("cf-ipcountry") || null,
      userAgent: headers.get("user-agent"),
      success,
    });
  } catch (error) {
    console.error("Failed to record login event:", error);
  }
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      async authorize(credentials, request) {
        const parsedCredentials = z
          .object({ email: z.email().max(255), password: z.string().min(6) })
          .safeParse(credentials);

        if (parsedCredentials.success) {
          const { email, password } = parsedCredentials.data;
          const user = await getUser(email);
          const passwordsMatch = user
            ? await bcrypt.compare(password, user.password)
            : false;
          await logLoginAttempt(email, passwordsMatch, request);

          if (user && passwordsMatch) return user;
        }
        console.log("Invalid credentials");
        return null;
      },
    }),
  ],
});
