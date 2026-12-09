// priority: 500

/**
 * @param {Object} customData
 * @param {Internal.CreateArrowEventJS} event
 * @param {{level: number, efficiency: number}} effectSource
 */
function SeekingArrowCreateArrow(customData, event, effectSource) {
    const player = event.player
    if (!player || !event.item.equals(player.mainHandItem)) return
    let effectLevel = effectSource.level
    let effectEfficiency = effectSource.efficiency
    if (effectEfficiency <= 0 || effectLevel <= 0) return
    let seekingArrowEntity = EntityJSUtils.createArrowFrom(event.getProjectile(), 'kubejs:seeking_arrow')
    seekingArrowEntity.persistentData.putInt('kubejs_seeking_target_id', -1)
    seekingArrowEntity.persistentData.putString('kubejs_seeking_target_uuid', '')
    seekingArrowEntity.persistentData.putBoolean('kubejs_seeking_stopped', false)
    seekingArrowEntity.persistentData.putFloat('kubejs_seeking_max_distance', 10 + effectLevel)
    seekingArrowEntity.persistentData.putFloat('kubejs_seeking_speed_factor', 1 + effectEfficiency * 0.25)
    event.setProjectile(seekingArrowEntity)
}

RegistryTetraEffectStrategy(
    new TetraEffectStrategyModel('kubejs:seeking_arrow')
        .addOnlyStrategy('create_arrow', SeekingArrowCreateArrow, ['mainhand'])
)
