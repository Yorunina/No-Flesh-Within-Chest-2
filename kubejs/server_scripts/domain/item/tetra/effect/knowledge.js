// priority: 500

/**
 * 在指定位置逐个生成 value 点经验的经验球
 * @param {Internal.Level} level
 * @param {BlockPos} pos
 * @param {number} count
 * @param {number} value
 */
function KnowledgeSpawnExperience(level, pos, count, value) {
    for (let i = 0; i < count; i++) {
        level.addFreshEntity(new $ExperienceOrb(level, pos.x + 0.5, pos.y + 0.5, pos.z + 0.5, value))
    }
}

/**
 * @param {Object} customData
 * @param {Internal.LootContextJS} event
 * @param {Object} effectSource
 */
function KnowledgeEntityLoot(customData, event, effectSource) {
    let sourceEntity = event.killerEntity
    if (!sourceEntity || !sourceEntity.isLiving()) return
    let effectLevel = effectSource.level
    if (effectLevel <= 0) return
    let pos = event.blockPos
    if (!pos) return
    let count = 0
    event.loot.forEach(itemStack => {
        count += itemStack.getCount()
    })
    if (count <= 0) return
    KnowledgeSpawnExperience(event.level, pos, count, effectLevel)
    event.loot.clear()
}

/**
 * @param {Object} customData
 * @param {Internal.LootContextJS} event
 * @param {Object} effectSource
 */
function KnowledgeBlockLoot(customData, event, effectSource) {
    let entity = event.entity
    if (!entity || !entity.isLiving()) return
    let effectLevel = effectSource.level
    if (effectLevel <= 0) return
    let pos = event.blockPos
    if (!pos) return
    let count = 0
    event.loot.forEach(itemStack => {
        count += itemStack.getCount()
    })
    if (count <= 0) return
    KnowledgeSpawnExperience(event.level, pos, count, effectLevel)
    event.loot.clear()
}

RegistryTetraEffectStrategy(
    new TetraEffectStrategyModel('kubejs:knowledge')
        .addOnlyStrategy('entity_loot', KnowledgeEntityLoot, ['mainhand', 'offhand'])
        .addOnlyStrategy('block_loot', KnowledgeBlockLoot, ['mainhand', 'offhand'])
)
