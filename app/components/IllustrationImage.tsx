"use client";

import Image from "next/image";
import { useState } from "react";

interface IllustrationImageProps {
  src: string;
  alt: string;
}

export function IllustrationImage({ src, alt }: IllustrationImageProps) {
  const [imageError, setImageError] = useState(false);

  if (imageError) {
    return null;
  }

  return (
    <Image
      src={src}
      alt={alt}
      className="h-full w-auto opacity-90"
      onError={() => setImageError(true)}
      width={300}
      height={200}
    />
  );
}
