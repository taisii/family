"use client";

import { Loader2 } from "lucide-react";
import Image from "next/image";
import { signIn } from "next-auth/react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export function GoogleLoginButton() {
  const [isLoading, setIsLoading] = useState(false);

  const handleGoogleLogin = async () => {
    setIsLoading(true);
    try {
      await signIn("google", { callbackUrl: "/dashboard" });
    } catch (error) {
      console.error("Login failed:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Button
      onClick={handleGoogleLogin}
      disabled={isLoading}
      className="w-full sm:w-auto flex items-center justify-center gap-3"
    >
      {isLoading ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <Image
          src="/google-icon.svg"
          alt="Google logo"
          width={20}
          height={20}
          className="h-5 w-5"
          onError={(e) => {
            e.currentTarget.src = "https://www.google.com/favicon.ico";
          }}
        />
      )}
      <span>Googleでログイン</span>
    </Button>
  );
}
