import Image from "next/image";
import type { Asset } from "@/content/site";

/** Fills its positioned parent. */
export function Photo({ asset, sizes, priority, className = "" }: { asset: Asset; sizes: string; priority?: boolean; className?: string }) {
  return (
    <Image src={asset.src} alt={asset.alt} fill sizes={sizes} preload={priority}
      className={`object-cover ${className}`} style={{ objectPosition: asset.position }} />
  );
}
