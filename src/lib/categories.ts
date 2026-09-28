// Category groupings for Halacha, Machshava, and Parsha. Topics in these sections
// live in subfolders under src/content/<section>/<category-slug>/<topic-slug>.yaml —
// the category slug (the first path segment of a content collection entry's `id`)
// is looked up here for display order, title, and emoji. For Parsha, most categories
// are the five Chumashim, plus one extra "Shnayim Mikra" category holding general
// (non-per-parsha) resources; topics within a Parsha category still sort by the
// annual-cycle `order` field rather than alphabetically (see sortWithinCategory
// below) — irrelevant for Shnayim Mikra since it holds a single topic. Gemara has
// its own page structure (masechta/perek/daf), so it doesn't use this module.

export type CategorizedSection = "halacha" | "machshava" | "parsha" | "general-resources";

export interface Category {
  slug: string;
  title: string;
  emoji: string;
}

export const CATEGORIES: Record<CategorizedSection, Category[]> = {
  machshava: [
    { slug: "god-creation-providence", title: "God, Creation & Providence", emoji: "🌌" },
    { slug: "human-nature-spiritual-life", title: "Human Nature & Spiritual Life", emoji: "🧠" },
    { slug: "torah-mitzvot-prayer", title: "Torah, Mitzvot & Prayer", emoji: "📖" },
    { slug: "good-evil-suffering-justice", title: "Good, Evil, Suffering & Justice", emoji: "⚖️" },
    { slug: "am-yisrael-exile-redemption", title: "Am Yisrael, Exile & Redemption", emoji: "🇮🇱" },
    { slug: "prophecy-afterlife-ultimate-reality", title: "Prophecy, Afterlife & Ultimate Reality", emoji: "🔮" },
    { slug: "moadim", title: "Moadim", emoji: "📅" },
  ],
  halacha: [
    { slug: "shabbat-moadim", title: "Shabbat & Moadim", emoji: "🕯️" },
    { slug: "tefillah-berachot", title: "Tefillah & Berachot", emoji: "🙏" },
    { slug: "personal-mitzvot", title: "Personal Mitzvot", emoji: "👕" },
    { slug: "kashrut", title: "Kashrut", emoji: "🍽️" },
    { slug: "family-lifecycle", title: "Family & Lifecycle", emoji: "👨‍👩‍👧" },
    { slug: "bein-adam-lachaveiro", title: "Bein Adam LaChaveiro", emoji: "⚖️" },
    { slug: "halachipedia", title: "Halachipedia", emoji: "📚" },
  ],
  parsha: [
    { slug: "bereishit", title: "Bereishit", emoji: "🌍" },
    { slug: "shemot", title: "Shemot", emoji: "🔥" },
    { slug: "vayikra", title: "Vayikra", emoji: "🕯️" },
    { slug: "bamidbar", title: "Bamidbar", emoji: "🏜️" },
    { slug: "devarim", title: "Devarim", emoji: "📜" },
    { slug: "shnayim-mikra", title: "Shnayim Mikra", emoji: "📚" },
  ],
  "general-resources": [
    { slug: "shiurim-general-torah", title: "Shiurim & General Torah Content", emoji: "🎧" },
    { slug: "gemara-daf-yomi", title: "Gemara & Daf Yomi", emoji: "📜" },
    { slug: "halacha", title: "Halacha", emoji: "⚖️" },
    { slug: "machshava", title: "Machshava", emoji: "💭" },
    { slug: "parsha", title: "Parsha", emoji: "📖" },
    { slug: "text-libraries-research", title: "Text Libraries & Research Tools", emoji: "🔎" },
    { slug: "seforim-purchases", title: "Seforim Purchases", emoji: "📚" },
  ],
};

// Halacha/Machshava topics sort alphabetically within a category; Parsha sorts by
// its annual-cycle `order` field instead, since that's the order they're read in.
export const CATEGORY_SORT: Record<CategorizedSection, "alphabetical" | "order"> = {
  halacha: "alphabetical",
  machshava: "alphabetical",
  parsha: "order",
  "general-resources": "alphabetical",
};

/** The category slug is the first path segment of a nested content collection entry id. */
export function categorySlugOf(entryId: string): string {
  return entryId.split("/")[0];
}
