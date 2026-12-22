"use client";

import { useState } from "react";
import {
  EarbudsArt,
  ElectronicsArt,
  HeadphonesArt,
  PhoneArt,
  SneakersArt,
} from "@/components/home/CategoryArt";

function FallbackArt({ title }: { title: string }) {
  const value = title.toLowerCase();
  if (value.includes("airpod") || value.includes("earbud")) return <EarbudsArt className="h-full w-full" />;
  if (value.includes("headphone") || value.includes("sony") || value.includes("audio")) {
    return <HeadphonesArt className="h-full w-full" />;
  }
  if (value.includes("samba") || value.includes("shoe") || value.includes("sneaker") || value.includes("adidas")) {
    return <SneakersArt className="h-full w-full" />;
  }
  if (value.includes("iphone") || value.includes("phone") || value.includes("pixel")) {
    return <PhoneArt className="h-full w-full" />;
  }
  return <ElectronicsArt className="h-full w-full" />;
}

export function ProductThumb({
  src,
  title,
  className = "h-16 w-16",
}: {
  src?: string | null;
  title: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  const showImage = Boolean(src) && !failed;

  return (
    <span className={`relative block overflow-hidden rounded-2xl bg-paper ${className}`}>
      {showImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src ?? ""}
          alt={title}
          className="h-full w-full object-cover"
          onError={() => setFailed(true)}
        />
      ) : (
        <FallbackArt title={title} />
      )}
    </span>
  );
}
