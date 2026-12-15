import type { Metadata } from "next";
import { SpaceHome } from "@/components/home/space-home";
import { SITE_NAME } from "@/lib/constants";
import { env } from "@/lib/env";
import { getDict, getLocale } from "@/lib/i18n";
import { jsonLdHtml, pageMeta } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const [d, locale] = await Promise.all([getDict(), getLocale()]);
  return pageMeta({ title: d.meta.title, description: d.meta.description, path: "/", locale, absoluteTitle: true });
}

/** Montaj Club bosh sahifasi (Videograf Club — /videograf) */
export default async function HomePage() {
  const d = await getDict();
  // Google uchun: sayt nomi (qidiruv natijasida "Montaj Club" deb chiqadi) va brend logotipi
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${env.appUrl}/#website`,
        url: `${env.appUrl}/`,
        name: SITE_NAME,
        description: d.meta.description,
        inLanguage: ["uz", "ru", "en"],
        publisher: { "@id": `${env.appUrl}/#organization` },
      },
      {
        "@type": "Organization",
        "@id": `${env.appUrl}/#organization`,
        name: SITE_NAME,
        url: `${env.appUrl}/`,
        logo: { "@type": "ImageObject", url: `${env.appUrl}/icon-512.png`, width: 512, height: 512 },
        areaServed: "UZ",
      },
    ],
  };

  return <SpaceHome space="edit" head={<script type="application/ld+json" dangerouslySetInnerHTML={jsonLdHtml(jsonLd)} />} />;
}
