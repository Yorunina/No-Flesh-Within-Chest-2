// priority: 500

/**
 * 按本次实际扣除的生命值吸血。
 * @param {Object} customData
 * @param {Internal.DamageAfterEventJS} event
 * @param {TetraEffectSource} effectSource
 */
function VampireEntityDamageAfter(customData, event, effectSource) {
    /**@type {Internal.LivingEntity} */
    const sourceEntity = event.source.actual
    if (!sourceEntity.isAlive() || !TetraAttackFullCharge(sourceEntity)) return
    if (effectSource.level <= 0 || effectSource.efficiency <= 0) return

    sourceEntity.heal(Math.min(event.healthLost * effectSource.level / 100, effectSource.efficiency))
}

RegistryTetraEffectStrategy(
    new TetraEffectStrategyModel('kubejs:vampire')
        .addOnlyStrategy('entity_damage_after', VampireEntityDamageAfter, ['mainhand'])
)
