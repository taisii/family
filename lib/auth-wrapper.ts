import {
  type AuthenticatedUser,
  getCurrentAuthenticatedUser,
  SessionNotFoundError,
  UserNotFoundError,
} from "@/service/user";
import { serviceError } from "@/service/errors";
import { err, type Result } from "@/service/result";

export async function withAuthAction<T>(
  fn: (user: AuthenticatedUser) => Promise<Result<T>>,
): Promise<Result<T>> {
  try {
    const user = await getCurrentAuthenticatedUser();
    return await fn(user);
  } catch (error) {
    if (
      error instanceof SessionNotFoundError ||
      error instanceof UserNotFoundError
    ) {
      return err(
        serviceError.notAuthorized(
          "ユーザー認証に失敗しました。再度ログインしてください。",
        ),
      );
    }
    console.error(error);
    return err(serviceError.internal());
  }
}
