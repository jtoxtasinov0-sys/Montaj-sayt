import type { Space } from "@/lib/space";
import type { Dict } from "./uz";

/**
 * Bo'limga mos lug'at: Videograf Club'da umumiy matnlar ustiga `d.video` yoziladi
 * (hero, narx bo'limlari, "Qanday ishlaydi" va h.k.), Montaj Club'da lug'at o'zgarmaydi.
 * Komponentlar odatdagidek `d` oladi — qaysi bo'limda ekanini bilishi shart emas.
 */
export function forSpace(d: Dict, space: Space): Dict {
  if (space === "edit") return d;
  const v = d.video;
  return {
    ...d,
    meta: { ...d.meta, ...v.meta },
    nav: { ...d.nav, postJob: v.postJob },
    hero: { ...d.hero, ...v.hero },
    tiers: { ...d.tiers, ...v.tiers },
    topEditors: { ...d.topEditors, ...v.topEditors },
    showcase: { ...d.showcase, ...v.showcase },
    how: { ...d.how, ...v.how },
    jobs: { ...d.jobs, ...v.jobs },
    // Savol-javoblar umumiy — faqat mutaxassis nomi almashadi (uz/ru/en)
    faq: { ...d.faq, items: d.faq.items.map((f) => ({ q: toVideo(f.q), a: toVideo(f.a) })) },
  };
}

function toVideo(s: string) {
  return s
    .replace(/([Mm])ontajor/g, (_, m: string) => (m === "M" ? "Videograf" : "videograf"))
    .replace(/([Мм])онтажёр/g, (_, m: string) => (m === "М" ? "Видеограф" : "видеограф"))
    .replace(/\beditor/g, "videographer");
}
