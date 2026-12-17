export { createTolka } from "./runtime.js";
export { defineLocale, definePlugin } from "./define.js";
export type { DefinedPlugin, PluginCreate } from "./define.js";
export type {
    ErrorInfo,
    PostResolve,
    ResolveInfo,
    Tolka,
    TolkaConfig,
} from "./runtime.js";

export {
    checkDictionary,
    checkExtends,
    formatFindings,
    localeCoverage,
    variantsOf,
} from "./check.js";
export type {
    ChainMember,
    DictionaryNode,
    Finding,
    LocaleCoverage,
    Rule,
    RuleFinding,
    Variant,
} from "./check.js";

export type {
    AnyDictionary,
    AnyPlugin,
    Catalog,
    ChainGuard,
    Content,
    Dictionary,
    DictionaryMeta,
    Extendable,
    Extended,
    ExtendsGuard,
    ExtendsProblem,
    HasTags,
    Leaf,
    LocaleDef,
    LocaleInput,
    LocalesOf,
    MessageOf,
    OptionalLocalesOf,
    Params,
    Plugin,
    RequiredLocalesOf,
    Resolved,
    SelfClosingError,
    SelfClosingTags,
    StateFromPlugins,
    TagNames,
    TagRenderers,
    Tagged,
    TaggedStates,
    TagsUsed,
    Value,
} from "./types.js";
