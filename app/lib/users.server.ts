import { eq } from "drizzle-orm"
import { getDb } from "./db.server"
import type { GithubProfile } from "./github.server"
import { sessions, snippetFiles, snippets, users } from "./schema.server"

export type UserRow = {
  id: string
  login: string
  name: string | null
  avatarUrl: string | null
}

/** 登录成功后把 GitHub 资料同步到 users 表（id 用 GitHub 数字 ID）。 */
export async function upsertGithubUser(profile: GithubProfile): Promise<void> {
  await getDb()
    .insert(users)
    .values({
      id: profile.id,
      login: profile.login,
      name: profile.name,
      avatarUrl: profile.avatarUrl
    })
    .onConflictDoUpdate({
      target: users.id,
      set: {
        login: profile.login,
        name: profile.name,
        avatarUrl: profile.avatarUrl,
        updatedAt: new Date()
      }
    })
    .run()
}

export async function getUserById(id: string): Promise<UserRow | null> {
  const row = await getDb()
    .select({
      id: users.id,
      login: users.login,
      name: users.name,
      avatarUrl: users.avatarUrl
    })
    .from(users)
    .where(eq(users.id, id))
    .get()
  return row ?? null
}

/**
 * 注销本站账户：永久删除该用户的全部 snippet（含文件内容）、所有会话和
 * users 表中的那一行。`db.batch` 在 D1 上是一个事务，任一步失败则整体回滚，
 * 不会留下“用户没了但 snippet 还在”的中间状态。
 *
 * 显式删除 snippet_files 而不依赖 ON DELETE CASCADE：D1 的级联行为取决于
 * 外键开关，这里不把数据安全押在它上面。
 */
export async function deleteUserAccount(userId: string): Promise<void> {
  const db = getDb()
  await db.batch([
    db
      .delete(snippetFiles)
      .where(
        eq(
          snippetFiles.snippetId,
          db
            .select({ id: snippets.id })
            .from(snippets)
            .where(eq(snippets.ownerId, userId))
        )
      ),
    db.delete(snippets).where(eq(snippets.ownerId, userId)),
    db.delete(sessions).where(eq(sessions.userId, userId)),
    db.delete(users).where(eq(users.id, userId))
  ])
}
