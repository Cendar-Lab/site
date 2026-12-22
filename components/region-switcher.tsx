"use client";
import { useState } from "react";
import Image from "next/image";
import { regions, type Lang } from "@/lib/games";
import g from "./games.module.css";

const loader = ({ src, width }: { src: string; width: number }) => `${src}-${width <= 828 ? 828 : 1600}.webp`;

export function RegionSwitcher({ lang, label, alt }: { lang: Lang; label: string; alt: string }) {
  const [active, setActive] = useState(0);
  const region = regions[active];
  return <div className={g.viewer}>
    <figure className={g.screen}>
      <Image key={region.id} loader={loader} src={`/images/games/${region.id}`} width={1600} height={900} priority
        sizes="(max-width: 900px) calc(100vw - 40px), 720px" alt={`${alt} ${region.name}`} />
      <figcaption aria-live="polite"><strong>{region.name}</strong><span>{region.rule[lang]}</span></figcaption>
    </figure>
    <div className={g.thumbs} role="group" aria-label={label}>
      {regions.map((item, index) => <button key={item.id} type="button" aria-pressed={index === active} aria-label={item.name} onClick={() => setActive(index)}>
        <Image unoptimized src={`/images/games/${item.id}-240.webp`} width={240} height={135} alt="" />
      </button>)}
    </div>
  </div>;
}
