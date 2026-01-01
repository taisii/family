import {
  getCurrentAuthenticatedUser,
  SessionNotFoundError,
  UserNotFoundError,
  type AuthenticatedUser,
} from "@/service/user";

export type ActionResult<T> =
  | { success: true; data: T }
  | { success: false; error: string };

export async function withAuthAction<T>(
  fn: (user: AuthenticatedUser) => Promise<T>
): Promise<ActionResult<T>> {
  try {
    const user = await getCurrentAuthenticatedUser();
    const data = await fn(user);
    return { success: true, data };
  } catch (error) {
    if (
      error instanceof SessionNotFoundError ||
      error instanceof UserNotFoundError
    ) {
      return {
        success: false,
        error: "ユーザー認証に失敗しました。再度ログインしてください。",
      };
    }
    if (error instanceof Error) {
      console.error(error);
      return { success: false, error: "処理中にエラーが発生しました。" };
    }
    return { success: false, error: "処理中にエラーが発生しました。" };
  }
}
