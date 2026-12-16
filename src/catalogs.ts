import type { Catalog, Leaf } from "./types.js";

/** What one dictionary reads from a locale's catalogues: key path to copy. */
export type CatalogEntry = Readonly<Record<string, Leaf>>;

export type CatalogStore = {
    add(locale: string, catalog: Catalog): void;
    /** The copy added for one dictionary in one locale, if any. */
    entry(locale: string, id: string | undefined): CatalogEntry | undefined;
    /** How many times `add` has been called for the locale. */
    revision(locale: string): number;
};

/**
 * Copy that reaches an instance from outside its dictionaries, by locale and
 * dictionary id. One store per instance, so two instances on a page never read
 * each other's copy.
 */
export function createCatalogStore(): CatalogStore {
    const byLocale = new Map<
        string,
        { revision: number; entries: Map<string, CatalogEntry> }
    >();

    return {
        add(locale, catalog) {
            let stored = byLocale.get(locale);
            if (!stored) {
                stored = { revision: 0, entries: new Map() };
                byLocale.set(locale, stored);
            }
            stored.revision += 1;
            // Calls for one locale merge, so a locale's copy can arrive in
            // several pieces.
            for (const [id, entry] of Object.entries(catalog)) {
                stored.entries.set(id, {
                    ...stored.entries.get(id),
                    ...entry,
                });
            }
        },

        entry(locale, id) {
            return id === undefined
                ? undefined
                : byLocale.get(locale)?.entries.get(id);
        },

        revision(locale) {
            return byLocale.get(locale)?.revision ?? 0;
        },
    };
}
