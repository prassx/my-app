import { blockLabel, tehsilLabel, townLabel } from "./sitapur";
import type { Lang } from "./taxonomy";

/** "Khairabad, Sitapur tehsil" / "Machhrehta block, Misrikh tehsil" */
export function placeLabel(
  r: { areaType: string; town: string | null; block: string | null; tehsil: string },
  lang: Lang,
): string {
  const tehsil = tehsilLabel(r.tehsil);
  if (r.areaType === "urban") {
    const town = townLabel(r.town);
    if (town.en === tehsil.en) return lang === "hi" ? `${town.hi} शहर` : `${town.en} town`;
    return lang === "hi" ? `${town.hi}, तहसील ${tehsil.hi}` : `${town.en}, ${tehsil.en} tehsil`;
  }
  const block = blockLabel(r.block);
  return lang === "hi"
    ? `ब्लॉक ${block.hi}, तहसील ${tehsil.hi}`
    : `${block.en} block, ${tehsil.en} tehsil`;
}
