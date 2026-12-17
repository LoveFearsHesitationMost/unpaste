import { redirect } from "react-router"
import type { Route } from "./+types/account-delete"
import { requireLogin } from "~/lib/auth.server"
import { destroySession, getSession } from "~/lib/session.server"
import { deleteUserAccount } from "~/lib/users.server"

/**
 * 注销本站账户：只删除本站的 users 行、会话与全部 snippet，
 * 不会影响 GitHub 上的账号或授权。删除是物理删除，没有回收站。
 */
export async function action({ context, request }: Route.ActionArgs) {
  const user = requireLogin(context, request)
  const session = await getSession(request.headers.get("Cookie"))

  await deleteUserAccount(user.id)

  return redirect("/", {
    headers: { "Set-Cookie": await destroySession(request, session) }
  })
}

/** 只接受 POST；直接用 GET 访问时回首页。 */
export function loader() {
  return redirect("/")
}
