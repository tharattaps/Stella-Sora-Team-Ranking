import { useState } from "react";
import { POT_IMG, type PotCard } from "@/data/potentials";

/** Potential card art from gachawiki, framed in the card's in-game colour */
export function CardImg({ c }: { c: PotCard }) {
  const [bad, setBad] = useState(false);
  return (
    <span className={"pc-img k" + c.k} aria-hidden="true">
      {!bad && <img alt="" src={POT_IMG + c.i + ".webp"} width={64} height={64} loading="lazy" referrerPolicy="no-referrer" onError={() => setBad(true)} />}
    </span>
  );
}
