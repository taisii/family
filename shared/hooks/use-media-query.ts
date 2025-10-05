"use client";

import { useState, useEffect } from "react";

export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    // サーバーサイドレンダリング時はfalseを返す
    if (typeof window === "undefined") {
      return;
    }

    const media = window.matchMedia(query);

    // 初期値を設定
    setMatches(media.matches);

    // メディアクエリの変更を監視
    const listener = () => setMatches(media.matches);
    media.addEventListener("change", listener);

    // クリーンアップ関数
    return () => media.removeEventListener("change", listener);
  }, [query]);

  return matches;
}
