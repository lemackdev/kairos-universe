import Image from "next/image";
import { readPublishedPortraits } from "../../../shared/branding";

export function hasPortrait(playerId: string): boolean {
  return readPublishedPortraits().some((portrait) => portrait.playerId === playerId);
}

export function PlayerPortrait({ playerId }: { playerId: string }) {
  const portrait = readPublishedPortraits().find(p => p.playerId === playerId);
  if (!portrait) return null;
  return <figure style={{ margin: "0 auto", width: "100%", maxWidth: 360 }}>
    <Image src={`/portraits/${portrait.playerId}.png`} alt={portrait.altText}
      width={portrait.width} height={portrait.height} sizes="(max-width: 640px) 95vw, 360px"
      style={{ display: "block", width: "100%", height: "auto" }} />
  </figure>;
}
