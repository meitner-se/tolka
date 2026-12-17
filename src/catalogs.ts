import type { Catalog, Leaf } from "./types.js";

/**
 * What one dictionary reads from a locale's catalogues: key path to copy. A
 * map, so a key named `toString` or `constructor` is absent until it is added
 * rather than an inherited function.
 */
export type CatalogEntry = ReadonlyMap<string, Leaf>;

export type CatalogStore = {
    add(locale: string, catalog: Catalog): void;
    /** The copy added for one dictionary in one locale, if any. */
    entry(locale: string, id: string | undefined): CatalogEntry | undefined;
    /** How many catalogues have been added for the locale. */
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
        {
            added: WeakSet<Catalog>;
            revision: number;
            entries: Map<string, Map<string, Leaf>>;
        }
    >();

    return {
        add(locale, catalog) {
            let stored = byLocale.get(locale);
            if (!stored) {
                stored = {
                    added: new WeakSet(),
                    revision: 0,
                    entries: new Map(),
                };
                byLocale.set(locale, stored);
            }
            // A server adds the same catalogue on every request. Counting
            // that as new copy would empty every cache keyed on the revision.
            if (stored.added.has(catalog)) {
                return;
            }
            stored.added.add(catalog);
            stored.revision += 1;

            // Calls for one locale merge, so its copy can arrive in pieces.
            for (const [id, copy] of Object.entries(catalog)) {
                let entry = stored.entries.get(id);
                if (!entry) {
                    entry = new Map();
                    stored.entries.set(id, entry);
                }
                for (const [key, leaf] of Object.entries(copy)) {
                    entry.set(key, leaf);
                }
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
