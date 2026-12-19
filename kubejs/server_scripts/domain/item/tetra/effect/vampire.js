// priority: 500

/**
 * 按本次实际扣除的生命值吸血。
 * @param {Object} customData
 * @param {Internal.DamageAfterEventJS} event
 * @param {{level: number, efficiency: number}} effectSource
 */
function VampireEntityDamageAfter(customData, event, effectSource) {
    /**@type {Internal.LivingEntity} */
    let sourceEntity = event.source.actual
    if (!TetraAttackFullCharge(event, sourceEntity)) return

    if (effectSource.level <= 0 || effectSource.efficiency <= 0) return

    let heal = Math.min(event.healthLost * effectSource.level / 100, effectSource.efficiency)
    if (heal <= 0 || !sourceEntity.isAlive()) return
    sourceEntity.heal(heal)
}

RegistryTetraEffectStrategy(
    new TetraEffectStrategyModel('kubejs:vampire')
        .addOnlyStrategy('entity_damage_after', VampireEntityDamageAfter, ['mainhand'])
)
