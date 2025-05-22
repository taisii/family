import { NextResponse } from "next/server";
import {
  getCurrentAuthenticatedUserData,
  getAuthenticatedSession,
} from "@/service/user";

export async function GET() {
  try {
    // Get session data first to access name and email
    const session = await getAuthenticatedSession();

    const dbUser = await getCurrentAuthenticatedUserData({
      id: true,
      role: true,
      // googleId: true, // if needed
    });

    if (!dbUser) {
      // This case should ideally be rare if session exists,
      // but good to handle (e.g., user deleted after session creation)
      return NextResponse.json(
        { error: "User not found in database" },
        { status: 404 }
      );
    }

    // Ensure essential fields from DB are present
    if (dbUser.id === undefined || typeof dbUser.role !== "string") {
      console.error(
        "Essential user data from database is missing (id or role):",
        dbUser
      );
      return NextResponse.json(
        { error: "Incomplete user data from database" },
        { status: 500 }
      );
    }

    // Session user should have email and name
    const sessionUser = session.user;
    if (!sessionUser?.email || !sessionUser?.name) {
      console.error(
        "Essential user data from session is missing (email or name):",
        sessionUser
      );
      return NextResponse.json(
        { error: "Incomplete user data from session" },
        { status: 500 }
      );
    }

    // Combine data from session (name, email) and DB (id, role)
    const clientSafeUserData = {
      id: dbUser.id,
      name: sessionUser.name,
      email: sessionUser.email,
      role: dbUser.role,
      // googleId: dbUser.googleId, // if you selected and need it
    };

    return NextResponse.json(clientSafeUserData);
  } catch (error: unknown) {
    console.error("Error in GET /api/user:", error);
    if (error instanceof Error && error.message === "SESSION_NOT_FOUND") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json(
      { error: "Internal server error while fetching user data" },
      { status: 500 }
    );
  }
}
