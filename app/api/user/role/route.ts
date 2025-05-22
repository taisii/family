import { NextResponse } from "next/server";
import { getCurrentAuthenticatedUserData } from "@/service/user";

export async function GET() {
  try {
    const user = await getCurrentAuthenticatedUserData({
      id: true,
      role: true,
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (user.id === undefined || user.role === undefined) {
      console.error("User data from service is missing id or role:", user);
      return NextResponse.json(
        { error: "Incomplete user data from service" },
        { status: 500 }
      );
    }

    return NextResponse.json({ id: user.id, role: user.role });
  } catch (error: unknown) {
    console.error("Error in GET /api/user/role:", error);
    if (error instanceof Error && error.message === "SESSION_NOT_FOUND") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json(
      { error: "Internal server error while fetching user role" },
      { status: 500 }
    );
  }
}
