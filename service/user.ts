import type { Prisma, User } from "@prisma/client";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

// --- エラークラスの定義  ---
export class SessionNotFoundError extends Error {
  constructor(message = "SESSION_NOT_FOUND") {
    super(message);
    this.name = "SessionNotFoundError";
  }
}

export class UserNotFoundError extends Error {
  constructor(message = "USER_NOT_FOUND") {
    super(message);
    this.name = "UserNotFoundError";
  }
}

export class DatabaseError extends Error {
  constructor(
    message = "DATABASE_ERROR",
    public originalError?: unknown,
  ) {
    super(message);
    this.name = "DatabaseError";
  }
}

// --- 型定義の改善 ---
/**
 * アプリケーションで必要とする認証済みユーザーの基本情報
 * NextAuthのセッション情報とDBの情報を組み合わせることを想定
 */
export type AuthenticatedUser = Pick<User, "id" | "role" | "googleId"> & {
  name?: string | null; // セッションから取得
  email?: string | null; // セッションから取得 (googleIdと重複するが、セッション情報として持つ)
};

const defaultUserSelectFields: Prisma.UserSelect = {
  id: true,
  role: true,
  googleId: true,
};

/**
 * 現在の認証済みセッションを取得します。
 * セッションが存在しない、またはユーザーメールがない場合は SessionNotFoundError をスローします。
 */
export async function getAuthenticatedSessionStrict() {
  const session = await auth();
  if (!session?.user?.email) {
    console.error("Unauthorized: User session not found or email is missing.");
    throw new SessionNotFoundError(
      "User session not found or email is missing.",
    );
  }
  return session;
}

/**
 * メールアドレス (googleId) を使用してデータベースからユーザーを検索します。
 * @param googleId ユーザーのメールアドレス (googleId)
 * @param selectFields Prismaのselectオブジェクト (オプション)
 * @returns ユーザーオブジェクト、見つからない場合はnull
 * @throws DatabaseError データベースエラー時
 */
export async function findUserByGoogleId(
  googleId: string,
  selectFields?: Prisma.UserSelect,
): Promise<Partial<User> | null> {
  if (!googleId) {
    console.warn("findUserByGoogleId called with no googleId");
    return null;
  }
  try {
    const user = await prisma.user.findUnique({
      where: { googleId: googleId },
      select: selectFields ?? defaultUserSelectFields,
    });
    return user;
  } catch (error) {
    console.error(`Error finding user by googleId ${googleId}:`, error);
    throw new DatabaseError(
      `DATABASE_ERROR_FIND_USER_BY_GOOGLE_ID: ${googleId}`,
      error,
    );
  }
}

/**
 * 現在認証されているユーザーの完全な情報（セッション情報 + DB情報）を取得します。
 * ユーザーが見つからない場合や必須情報が欠けている場合はエラーをスローします。
 * @param selectDbFields DBから取得するフィールド (オプション)
 * @returns AuthenticatedUser オブジェクト
 * @throws SessionNotFoundError セッションが見つからない場合
 * @throws UserNotFoundError DBにユーザーが見つからない場合
 * @throws DatabaseError データベースエラー時
 */
export async function getCurrentAuthenticatedUser(
  selectDbFields?: Prisma.UserSelect,
): Promise<AuthenticatedUser> {
  const session = await getAuthenticatedSessionStrict(); // 内部でエラーをスロー

  // session.user.email は googleId として扱う
  const googleId = session.user.email;
  if (!googleId) {
    throw new SessionNotFoundError("Session does not contain user email");
  }

  // selectDbFields と defaultUserSelectFields をマージする
  const finalSelectFields = {
    ...defaultUserSelectFields, // デフォルトで必須フィールドは常にtrue
    ...(selectDbFields || {}), // 呼び出し側からの指定があればマージ (id:true などで上書きも可能)
  };

  const dbUser = await findUserByGoogleId(googleId, finalSelectFields);

  if (!dbUser) {
    console.error(
      `User with googleId ${googleId} not found in database though session exists.`,
    );
    throw new UserNotFoundError(`User with googleId ${googleId} not found`);
  }

  // DBから取得した情報で必須フィールドをチェック
  // id, role, googleId は defaultUserSelectFields または selectDbFields で取得される前提
  if (
    dbUser.id === undefined ||
    typeof dbUser.role !== "string" ||
    typeof dbUser.googleId !== "string"
  ) {
    console.error(
      "Essential user data from database is missing (id, role, or googleId):",
      dbUser,
    );
    // このエラーは、selectDbFieldsの指定が不適切だった場合にも起こりうる
    throw new Error(
      "Incomplete user data from database for authenticated user. Ensure id, role, and googleId are selected.",
    );
  }

  // selectDbFields で指定されたフィールドとデフォルトフィールドをマージして返す
  // AuthenticatedUser 型にキャストする前に、必要なプロパティが存在することを確認
  const authenticatedUserData: AuthenticatedUser = {
    id: dbUser.id as number,
    role: dbUser.role as string,
    googleId: dbUser.googleId as string,
    name: session.user.name,
    email: session.user.email,
  };

  // selectDbFields で指定された追加フィールドをマージ
  // defaultUserSelectFields に含まれないフィールドのみを追加する
  if (selectDbFields) {
    for (const key in selectDbFields) {
      if (
        selectDbFields[key as keyof Prisma.UserSelect] === true &&
        !(key in defaultUserSelectFields)
      ) {
        if (key in dbUser) {
          // dbUser にプロパティが存在することを確認
          (authenticatedUserData as Record<string, unknown>)[key] = (
            dbUser as Record<string, unknown>
          )[key];
        }
      }
    }
  }

  return authenticatedUserData;
}

export async function findUserById(
  id: number,
  selectFields?: Prisma.UserSelect,
): Promise<Partial<User> | null> {
  try {
    const user = await prisma.user.findUnique({
      where: { id },
      select: selectFields ?? defaultUserSelectFields,
    });
    return user;
  } catch (error) {
    console.error(`Error finding user by ID ${id}:`, error);
    throw new DatabaseError(`DATABASE_ERROR_FIND_USER_BY_ID: ${id}`, error);
  }
}
