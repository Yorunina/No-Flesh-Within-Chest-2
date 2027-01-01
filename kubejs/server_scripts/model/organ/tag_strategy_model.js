// priority: 2000
/**
 * Tag 羁绊。内容：server_scripts/domain/organ/tag_effect/<tag>.js（priority 500）
 * 单标签签名：(customData, event, tagId, count)
 * 组合标签签名：(customData, event, comboId, counts)
 * 件数读取 Java 正常重算快照；customDataMap.tagEffect 保留派发与前次计数。
 * 已派发：chest_cavity_update、food_eaten、mob_effect_applicable。
 */
const TagEffectStateKey = 'tagEffect'

/**
 * 规范化标签 ID（去除可选的 # 前缀）。
 * @param {string} tagId
 * @returns {string}
 */
function NormalizeTagId(tagId) {
    if (!tagId) return ''
    let normalized = String(tagId).trim()
    return normalized.startsWith('#') ? normalized.substring(1) : normalized
}

/**
 * 创建指定器官标签的羁绊策略集合。
 * @constructor
 * @param {string} tagId
 */
function TagStrategyModel(tagId) {
    this.tagId = NormalizeTagId(tagId)
    /** @type {Object<string, PriorityFuncModel[]>} */
    this.strategyMap = {}
    return this
}

TagStrategyModel.prototype = {
    /**
     * 添加标签羁绊策略；同一事件按优先级降序执行。
     * @param {$OrganEventIdType} eventId
     * @param {(customData: OrganEventCustomData & OrganChestCavityUpdateStrategyCustomData, event: Internal.EvaluateChestCavityJS | Internal.FoodEatenEventJS | Internal.MobEffectEvent$Applicable, tagId: string, count: number) => void} func
     * @param {number} [priority=0]
     * @returns {TagStrategyModel}
     */
    addStrategy: function (eventId, func, priority) {
        if (!this.strategyMap[eventId]) {
            this.strategyMap[eventId] = []
        }
        this.strategyMap[eventId].push(new PriorityFuncModel(func, priority))
        return this
    },
}

/**
 * 创建多个器官标签组合（如 A + B）的羁绊策略集合。
 * 同件器官同时带多个标签时，各自计数都会 +1。
 * @constructor
 * @param {string} comboId
 * @param {string[]} tagIds
 */
function ComboTagStrategyModel(comboId, tagIds) {
    this.comboId = comboId
    /** @type {string[]} */
    this.tagIds = []
    if (tagIds && tagIds.length > 0) {
        for (let i = 0; i < tagIds.length; i++) {
            let normalized = NormalizeTagId(tagIds[i])
            if (normalized && this.tagIds.indexOf(normalized) == -1) {
                this.tagIds.push(normalized)
            }
        }
    }
    /** @type {Object<string, PriorityFuncModel[]>} */
    this.strategyMap = {}
    return this
}

ComboTagStrategyModel.prototype = {
    /**
     * 添加组合标签羁绊策略；同一事件按优先级降序执行。
     * @param {$OrganEventIdType} eventId
     * @param {(customData: OrganEventCustomData & OrganChestCavityUpdateStrategyCustomData, event: Internal.EvaluateChestCavityJS | Internal.FoodEatenEventJS | Internal.MobEffectEvent$Applicable, comboId: string, counts: Object<string, number>) => void} func
     * @param {number} [priority=0]
     * @returns {ComboTagStrategyModel}
     */
    addStrategy: function (eventId, func, priority) {
        if (!this.strategyMap[eventId]) {
            this.strategyMap[eventId] = []
        }
        this.strategyMap[eventId].push(new PriorityFuncModel(func, priority))
        return this
    },
}

/**
 * 读取胸腔缓存的标签计数及事件派发表。
 * @param {Internal.ChestCavityInstance | null} chestCavity
 * @returns {{counts: Object<string, number>, previousCounts: Object<string, number>, byEvent: Object<string, string[]>, comboCounts: Object<string, Object<string, number>>, previousComboCounts: Object<string, Object<string, number>>, comboByEvent: Object<string, string[]>} | null}
 */
function GetTagEffectState(chestCavity) {
    if (!chestCavity) return null
    return GetCustomDataMap(chestCavity, TagEffectStateKey, null)
}

/**
 * 读取 Java 查询索引中的当前标签件数。
 * @param {Internal.ChestCavityInstance | null} chestCavity
 * @param {string} tagId
 * @returns {number}
 */
function GetTagCount(chestCavity, tagId) {
    if (!chestCavity) return 0
    return chestCavity.getOrganQueryIndex().getTagCount(NormalizeTagId(tagId))
}

/**
 * 读取上次重算前保存的标签件数。
 * @param {Internal.ChestCavityInstance | null} chestCavity
 * @param {string} tagId
 * @returns {number}
 */
function GetPreviousTagCount(chestCavity, tagId) {
    let state = GetTagEffectState(chestCavity)
    if (!state || !state.previousCounts) return 0
    let count = state.previousCounts[NormalizeTagId(tagId)]
    return count ? count : 0
}

/**
 * 判断标签计数表是否同时满足所有阈值要求。
 * @param {Object<string, number> | null} counts
 * @param {Object<string, number>} requirements
 * @returns {boolean}
 */
function HasTagCounts(counts, requirements) {
    if (!counts || !requirements) return false
    let tagIds = Object.keys(requirements)
    if (tagIds.length == 0) return false
    for (let i = 0; i < tagIds.length; i++) {
        let rawId = tagIds[i]
        let tagId = NormalizeTagId(rawId)
        let current = counts[tagId]
        if (current == undefined || current == null) current = 0
        if (current < requirements[rawId]) return false
    }
    return true
}

/**
 * 读取当前缓存的组合标签计数表。
 * @param {Internal.ChestCavityInstance | null} chestCavity
 * @param {string} comboId
 * @returns {Object<string, number>}
 */
function GetComboTagCounts(chestCavity, comboId) {
    let state = GetTagEffectState(chestCavity)
    if (!state || !state.comboCounts || !state.comboCounts[comboId]) return {}
    return state.comboCounts[comboId]
}

/**
 * 读取上次重算前保存的组合标签计数表。
 * @param {Internal.ChestCavityInstance | null} chestCavity
 * @param {string} comboId
 * @returns {Object<string, number>}
 */
function GetPreviousComboTagCounts(chestCavity, comboId) {
    let state = GetTagEffectState(chestCavity)
    if (!state || !state.previousComboCounts || !state.previousComboCounts[comboId]) return {}
    return state.previousComboCounts[comboId]
}

/**
 * @param {Internal.LivingEntity} entity
 * @param {string} effectId
 * @param {number} count
 * @param {number} minCount
 */
function RemovePlayerEffectIfTag(entity, effectId, count, minCount) {
    if (count < minCount) return
    if (!entity || !entity.isPlayer()) return
    entity.removeEffect(effectId)
}

/**
 * @param {Internal.MobEffectEvent$Applicable} event
 * @param {Internal.MobEffect} mobEffect
 * @param {number} count
 * @param {number} minCount
 */
function DenyPlayerEffectIfTag(event, mobEffect, count, minCount) {
    if (count < minCount) return
    const entity = event.getEntity()
    if (!entity || !entity.isPlayer()) return
    const effectInstance = event.getEffectInstance()
    if (!effectInstance) return
    if (!effectInstance.getEffect().equals(mobEffect)) return
    event.setResult('deny')
}

/**
 * @param {Internal.ChestCavityInstance} chestCavity
 */
function RebuildTagEffectState(chestCavity) {
    if (!chestCavity || !chestCavity.inventory) return
    let previous = GetTagEffectState(chestCavity)
    let previousCounts = previous && previous.counts ? previous.counts : {}
    let previousComboCounts = previous && previous.comboCounts ? previous.comboCounts : {}
    let counts = {}
    let byEvent = {}
    let comboCounts = {}
    let comboByEvent = {}

    let tagIds = Object.keys(TagStrategyMap)
    for (let i = 0; i < tagIds.length; i++) {
        let tagId = tagIds[i]
        let count = GetTagCount(chestCavity, tagId)
        counts[tagId] = count
        let strategyModel = TagStrategyMap[tagId]
        if (!strategyModel || !strategyModel.strategyMap) continue
        let eventIds = Object.keys(strategyModel.strategyMap)
        for (let j = 0; j < eventIds.length; j++) {
            let eventId = eventIds[j]
            if (eventId != 'chest_cavity_update' && count <= 0) continue
            if (!byEvent[eventId]) byEvent[eventId] = []
            byEvent[eventId].push(tagId)
        }
    }

    let comboIds = Object.keys(ComboTagStrategyMap)
    for (let i = 0; i < comboIds.length; i++) {
        let comboId = comboIds[i]
        let strategyModel = ComboTagStrategyMap[comboId]
        if (!strategyModel || !strategyModel.strategyMap || !strategyModel.tagIds || strategyModel.tagIds.length == 0) continue
        let currentComboCounts = {}
        let allPresent = true
        for (let j = 0; j < strategyModel.tagIds.length; j++) {
            let tagId = strategyModel.tagIds[j]
            let count = counts[tagId]
            if (count == undefined || count == null) {
                count = GetTagCount(chestCavity, tagId)
                counts[tagId] = count
            }
            currentComboCounts[tagId] = count
            if (count <= 0) allPresent = false
        }
        comboCounts[comboId] = currentComboCounts
        let eventIds = Object.keys(strategyModel.strategyMap)
        for (let j = 0; j < eventIds.length; j++) {
            let eventId = eventIds[j]
            if (eventId != 'chest_cavity_update' && !allPresent) continue
            if (!comboByEvent[eventId]) comboByEvent[eventId] = []
            comboByEvent[eventId].push(comboId)
        }
    }

    SetCustomDataMap(chestCavity, TagEffectStateKey, {
        counts: counts,
        previousCounts: previousCounts,
        byEvent: byEvent,
        comboCounts: comboCounts,
        previousComboCounts: previousComboCounts,
        comboByEvent: comboByEvent
    })
}

/**
 * @param {string} eventId
 * @param {Internal.ChestCavityInstance} chestCavity
 * @param {any[]} args customData already unshifted
 */
function RunTagStrategies(eventId, chestCavity, args) {
    if (!chestCavity) return
    let state = GetTagEffectState(chestCavity)
    if (!state) return
    let strategyFuncList = []

    let tagIds = state.byEvent ? state.byEvent[eventId] : null
    if (tagIds && tagIds.length > 0) {
        for (let i = 0; i < tagIds.length; i++) {
            let tagId = tagIds[i]
            let strategyModel = TagStrategyMap[tagId]
            if (!strategyModel) continue
            let eventStrategies = strategyModel.strategyMap[eventId]
            if (!eventStrategies || eventStrategies.length == 0) continue
            let count = state.counts[tagId]
            if (count == undefined || count == null) count = 0
            for (let j = 0; j < eventStrategies.length; j++) {
                strategyFuncList.push(new PriorityArgsModel(eventStrategies[j], args.concat(tagId, count)))
            }
        }
    }

    let comboIds = state.comboByEvent ? state.comboByEvent[eventId] : null
    if (comboIds && comboIds.length > 0) {
        for (let i = 0; i < comboIds.length; i++) {
            let comboId = comboIds[i]
            let strategyModel = ComboTagStrategyMap[comboId]
            if (!strategyModel) continue
            let eventStrategies = strategyModel.strategyMap[eventId]
            if (!eventStrategies || eventStrategies.length == 0) continue
            let currentComboCounts = state.comboCounts && state.comboCounts[comboId] ? state.comboCounts[comboId] : {}
            for (let j = 0; j < eventStrategies.length; j++) {
                strategyFuncList.push(new PriorityArgsModel(eventStrategies[j], args.concat(comboId, currentComboCounts)))
            }
        }
    }

    if (strategyFuncList.length == 0) return
    strategyFuncList.sort((a, b) => b.getPriority() - a.getPriority())
    strategyFuncList.forEach((model) => {
        model.getFunc().apply(null, model.getArgs())
    })
}
