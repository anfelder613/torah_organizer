// Build-time index of every resource on the site. Used by the search page and by the
// workspace's "Add from the site" picker (src/pages/workspace/saved-links/). Runs only in
// page frontmatter (it calls getCollection), and the result is embedded in the page as JSON.
import { getCollection } from "astro:content";
import { SECTION_IDS, SECTION_META, RESOURCE_TYPE_LABELS } from "./sections";

export type IndexItem = {
  title: string;
  url: string;
  type: string;
  meta: string;
  description: string;
  where: string; // "Section › Topic"
  whereUrl: string;
};

export async function buildSearchIndex(): Promise<IndexItem[]> {
  const base = import.meta.env.BASE_URL;
  const items: IndexItem[] = [];

  for (const section of SECTION_IDS) {
    const entries = await getCollection(section);
    for (const entry of entries) {
      for (const r of entry.data.resources) {
        items.push({
          title: r.title,
          url: r.url,
          type: RESOURCE_TYPE_LABELS[r.type] ?? r.type,
          meta: [r.author, r.language, r.format].filter(Boolean).join(" · "),
          description: r.description ?? "",
          where: `${SECTION_META[section].title} › ${entry.data.title}`,
          whereUrl: `${base}${section}/${entry.id}/`,
        });
      }
    }
  }

  // Gemara: index each perek's shiur (individual dapim are just Sefaria text links).
  const perakim = await getCollection("gemara");
  for (const p of perakim) {
    if (!p.data.shiur) continue;
    const masechtaSlug = p.id.split("/")[0];
    items.push({
      title: p.data.shiur.title,
      url: p.data.shiur.url,
      type: RESOURCE_TYPE_LABELS.shiur,
      meta: p.data.shiur.author ?? "",
      description: "",
      where: `Gemara › ${p.data.masechta} › ${p.data.title}`,
      whereUrl: `${base}gemara/mesechtos/${masechtaSlug}/`,
    });
  }

  return items;
}
