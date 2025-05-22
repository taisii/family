"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";

type UserRole = "ADMIN" | "USER" | null;

/**
 * ユーザーのロールを取得するカスタムフック
 * このフックはクライアントコンポーネントで使用します
 */
export function useUserRole() {
  const { data: session, status } = useSession();
  const [role, setRole] = useState<UserRole>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // ユーザーがログインしていない場合
    if (status === "unauthenticated") {
      setRole(null);
      setIsLoading(false);
      return;
    }

    // まだセッションがロード中の場合
    if (status === "loading") {
      setIsLoading(true);
      return;
    }

    // ユーザーがログインしている場合、ロールを取得
    const fetchUserRole = async () => {
      try {
        setIsLoading(true);
        const response = await fetch("/api/user/role");
        const data = await response.json();

        if (!response.ok) {
          // APIが返すエラーメッセージを使用する
          throw new Error(data.error || "ユーザーロールの取得に失敗しました");
        }
        setRole(data.role);
      } catch (err) {
        console.error("Failed to fetch user role:", err);
        setError(err instanceof Error ? err.message : "エラーが発生しました");
      } finally {
        setIsLoading(false);
      }
    };

    fetchUserRole();
  }, [session, status]);

  const isAdmin = role === "ADMIN";

  return { role, isAdmin, isLoading, error };
}
