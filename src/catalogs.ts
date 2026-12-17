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
    /** How many times `add` has changed the locale's copy. */
    revision(locale: string): number;
};

/**
 * Compared by value: a catalogue parsed again from the same file holds new
 * objects for its tagged values, and that is not a change of copy.
 */
function sameLeaf(left: Leaf | undefined, right: Leaf | undefined): boolean {
    return (
        left === right ||
        (typeof left === "object" &&
            typeof right === "object" &&
            JSON.stringify(left) === JSON.stringify(right))
    );
}

/**
 * Copy that reaches an instance from outside its dictionaries, by locale and
 * dictionary id. One store per instance, so two instances on a page never read
 * each other's copy.
 */
export function createCatalogStore(): CatalogStore {
    const byLocale = new Map<
        string,
        { revision: number; entries: Map<string, Map<string, Leaf>> }
    >();

    return {
        add(locale, catalog) {
            let stored = byLocale.get(locale);
            if (!stored) {
                stored = { revision: 0, entries: new Map() };
                byLocale.set(locale, stored);
            }
            // Calls for one locale merge, so its copy can arrive in several
            // pieces. The revision moves only when copy changed, so a server
            // that adds the same catalogue on every request keeps its caches.
            let changed = false;
            for (const [id, copy] of Object.entries(catalog)) {
                let entry = stored.entries.get(id);
                if (!entry) {
                    entry = new Map();
                    stored.entries.set(id, entry);
                }
                for (const [key, leaf] of Object.entries(copy)) {
                    if (!sameLeaf(entry.get(key), leaf)) {
                        entry.set(key, leaf);
                        changed = true;
                    }
                }
            }
            if (changed) {
                stored.revision += 1;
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
