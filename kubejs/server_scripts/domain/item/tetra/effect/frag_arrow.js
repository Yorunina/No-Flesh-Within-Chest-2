// priority: 500

/**
 * @param {Object} customData
 * @param {Internal.CreateArrowEventJS} event
 * @param {{level: number, efficiency: number}} effectSource
 */
function FragArrowCreateArrow(customData, event, effectSource) {
    const player = event.player
    if (!player || !event.item.equals(player.mainHandItem)) return
    let effectLevel = effectSource.level
    let effectEfficiency = effectSource.efficiency
    if (effectEfficiency <= 0 || effectLevel <= 0) return
    let aoeArrowEntity = EntityJSUtils.createArrowFrom(event.getProjectile(), 'kubejs:aoe_arrow')
    aoeArrowEntity.persistentData.putBoolean('kubejs_aoe_done', false)
    aoeArrowEntity.persistentData.putFloat('kubejs_aoe_damage_factor', 0.1 + effectEfficiency * 0.1)
    aoeArrowEntity.persistentData.putFloat('kubejs_aoe_size', 2 + effectLevel * 0.5)
    event.setProjectile(aoeArrowEntity)
}

RegistryTetraEffectStrategy(
    new TetraEffectStrategyModel('kubejs:frag_arrow')
        .addOnlyStrategy('create_arrow', FragArrowCreateArrow, ['mainhand'])
)
