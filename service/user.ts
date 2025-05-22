import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import type { User, Prisma } from "@prisma/client";

const defaultUserSelectFields: Prisma.UserSelect = {
  id: true,
  role: true,
  googleId: true,
};

/**
 * Retrieves the current authenticated user's session.
 * Throws an error if the user is not authenticated or email is missing.
 */
export async function getAuthenticatedSession() {
  const session = await auth();
  if (!session?.user?.email) {
    // Consider a custom error type or a more specific error message
    // For API routes, it's often better to let them handle the NextResponse
    console.error("Unauthorized: User session not found or email is missing.");
    throw new Error("SESSION_NOT_FOUND"); // Use a code for easier handling in API routes
  }
  return session;
}

/**
 * Finds a user by their email (which seems to be googleId in your schema).
 * Returns null if the user is not found.
 *
 * @param email The email (googleId) of the user to find.
 * @param selectFields Optional Prisma select object to specify which fields to return.
 * @returns The user object or null.
 */
export async function findUserByEmail(
  email: string,
  selectFields?: Prisma.UserSelect
): Promise<Partial<User> | null> {
  if (!email) {
    console.warn("findUserByEmail called with no email");
    return null;
  }
  try {
    const user = await prisma.user.findUnique({
      where: { googleId: email },
      select: selectFields ?? defaultUserSelectFields,
    });
    return user;
  } catch (error) {
    console.error(`Error finding user by email ${email}:`, error);
    throw new Error("DATABASE_ERROR_FIND_USER_BY_EMAIL");
  }
}

/**
 * Finds a user by their ID.
 * Returns null if the user is not found.
 *
 * @param id The ID of the user to find.
 * @param selectFields Optional Prisma select object to specify which fields to return.
 * @returns The user object or null.
 */
export async function findUserById(
  id: number,
  selectFields?: Prisma.UserSelect
): Promise<Partial<User> | null> {
  try {
    const user = await prisma.user.findUnique({
      where: { id },
      select: selectFields ?? defaultUserSelectFields,
    });
    return user;
  } catch (error) {
    console.error(`Error finding user by ID ${id}:`, error);
    throw new Error("DATABASE_ERROR_FIND_USER_BY_ID");
  }
}

/**
 * Gets the full data for the currently authenticated user.
 * Combines session check and user fetching.
 * Returns null if not authenticated or user not found.
 * Throws errors for session issues or database issues.
 *
 * @param selectFields Optional Prisma select object.
 * @returns The authenticated user's data or null if not found.
 */
export async function getCurrentAuthenticatedUserData(
  selectFields?: Prisma.UserSelect
): Promise<Partial<User> | null> {
  const session = await getAuthenticatedSession(); // Throws if session is invalid
  // Assuming session.user.email is the googleId
  return findUserByEmail(session.user.email!, selectFields);
}
