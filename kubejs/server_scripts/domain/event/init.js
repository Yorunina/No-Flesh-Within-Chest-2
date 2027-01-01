// priority: 999
/**
 * Organ item -> event -> strategy functions
 * @type {Object<string, OrganStrategyModel>}
 */
const OrganStrategyMap = {}

/**
 * Tetra effect key -> event -> priority strategies
 * @type {Object<string, TetraOrganEffectModel>}
 */
const TetraOrganEffectStrategyMap = {}

/**
 * Tetra weapon strategies by effect ID and by event (in registration order).
 * @type {{byEffect: Object<string, TetraEffectStrategyModel>, byEvent: Object<string, TetraEffectStrategyModel[]>}}
 */
const TetraEffectStrategyMap = {
    byEffect: {},
    byEvent: {},
}

/**
 * Champion affix -> event -> strategy functions
 * @type {Object<string, ChampionEventModel>}
 */
const ChampionStrategyMap = {}

/**
 * Curio event -> item -> strategy functions
 * @type {Object<string, Object<string, function(...any)[]>: void>>}
 */
const CuriosStrategyMap = {}

/**
 * Chest cavity tag id -> tag strategy model
 * @type {Object<string, TagStrategyModel>}
 */
const TagStrategyMap = {}

/**
 * Chest cavity combo tag id -> combo tag strategy model
 * @type {Object<string, ComboTagStrategyModel>}
 */
const ComboTagStrategyMap = {}

/**
 * Void arena summon id -> summon model
 * @type {Object<string, VoidArenaSummonModel>}
 */
const VoidArenaSummonMap = {}

/**
 * @param {OrganStrategyModel} strategyModel
 */
function RegistryOrganStrategy(strategyModel) {
    OrganStrategyMap[strategyModel.itemId] = strategyModel
}

/**
 * @param {TetraOrganEffectModel} strategyModel
 */
function RegistryTetraOrganEffectStrategy(strategyModel) {
    TetraOrganEffectStrategyMap[strategyModel.effectId] = strategyModel
}

/**
 * @param {TetraEffectStrategyModel} strategyModel
 */
function RegistryTetraEffectStrategy(strategyModel) {
    const { byEffect, byEvent } = TetraEffectStrategyMap
    const effectId = strategyModel.effectId
    if (byEffect[effectId]) {
        throw new Error('Duplicate Tetra effect strategy: ' + effectId)
    }
    byEffect[effectId] = strategyModel
    Object.keys(strategyModel.strategyMap).forEach(eventId => {
        if (!byEvent[eventId]) byEvent[eventId] = []
        byEvent[eventId].push(strategyModel)
    })
}

/**
 * @param {ChampionStrategyModel} strategyModel
 */
function RegistryChampionStrategy(strategyModel) {
    ChampionStrategyMap[strategyModel.id] = strategyModel
}

/**
 * @param {CuriosStrategyModel} strategyModel
 */
function RegistryCuriosStrategy(strategyModel) {
    CuriosStrategyMap[strategyModel.itemId] = strategyModel
}

/**
 * @param {TagStrategyModel} strategyModel
 */
function RegistryTagStrategy(strategyModel) {
    TagStrategyMap[strategyModel.tagId] = strategyModel
}

/**
 * @param {ComboTagStrategyModel} strategyModel
 */
function RegistryComboTagStrategy(strategyModel) {
    ComboTagStrategyMap[strategyModel.comboId] = strategyModel
}

/**
 * @param {VoidArenaSummonModel} summonModel
 */
function RegistryVoidArenaSummon(summonModel) {
    VoidArenaSummonMap[summonModel.id] = summonModel
}
