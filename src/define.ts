import type {
    AnyPlugin,
    LocaleDef,
    Plugin,
    Tagged,
    TaggedStates,
} from "./types.js";

/**
 * The authoring helper a plugin hands to content files, so they never write the
 * `__tag` marker by hand.
 */
export type PluginCreate<Tag extends string> = <
    const States extends TaggedStates,
>(
    states: States
) => Tagged<Tag, States>;

/**
 * What `definePlugin` returns: the plugin plus its authoring helper.
 *
 * A package that defines a plugin and re-exports it has to name this type. The
 * inferred one mentions `PluginCreate`, and a package that emits declarations
 * then fails with TS2883 -- "cannot be named without a reference to ...; a type
 * annotation is necessary" -- so leaving it unnamed is not an option
 * downstream.
 */
export type DefinedPlugin<Tag extends string, Axis> = Plugin<Tag, Axis> & {
    create: PluginCreate<Tag>;
};

/**
 * Returns the literal shape rather than the `Plugin` interface, so whether a
 * `defaultAxisValue` was declared survives into `StateFromPlugins`, plus a
 * synthesised `create` so every plugin need not write the same two lines.
 */
export function definePlugin<const P extends AnyPlugin>(
    plugin: P
): P & { create: PluginCreate<P["tag"]> } {
    return {
        ...plugin,
        create: (states) => ({ __tag: plugin.tag, states }),
    };
}

/** A bare code is shorthand for a required locale. */
export function defineLocale<const Code extends string>(
    code: Code
): LocaleDef<Code, false>;
export function defineLocale<
    const Code extends string,
    const Optional extends boolean,
>(code: Code, options: { optional: Optional }): LocaleDef<Code, Optional>;
export function defineLocale(
    code: string,
    options?: { optional?: boolean }
): LocaleDef {
    return { code, optional: options?.optional ?? false };
}
