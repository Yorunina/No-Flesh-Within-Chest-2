// priority: 500
/**
 * @param {Object} customData
 * @param {Internal.LootContextJS} event
 * @param {Object} effectSource
 */
function BeheadingEntityLoot(customData, event, effectSource) {
    const entity = event.entity
    if (!entity || !entity.isLiving()) return
    const killer = event.killerEntity
    if (!killer || !killer.isLiving()) return
    let effectLevel = effectSource.level
    if (effectLevel <= 0) return
    if (Math.random() > effectLevel * 0.02) return
    let headItem = GetEntityHeadItem(entity)
    if (!headItem) return
    event.loot.add(headItem)
}

RegistryTetraEffectStrategy(
    new TetraEffectStrategyModel('kubejs:beheading')
        .addOnlyStrategy('entity_loot', BeheadingEntityLoot, ['mainhand', 'offhand'])
)
