// priority: 500

/**
 * @param {Object} customData
 * @param {Internal.DamageAfterEventJS} event
 * @param {TetraEffectSource} effectSource
 */
function FlameStrikeEntityDamageAfter(customData, event, effectSource) {
    /**@type {Internal.LivingEntity} */
    const sourceEntity = event.source.actual
    const targetEntity = event.entity
    if (!targetEntity.isAlive()) return
    if (!TetraAttackFullCharge(sourceEntity)) return
    if (effectSource.efficiency <= 0 || effectSource.level <= 0) return
    const fireTicks = targetEntity.getRemainingFireTicks()
    const needTicks = effectSource.level * 20 * 10
    if (fireTicks <= needTicks) return
    const damage = fireTicks / 20 * effectSource.efficiency * 0.5
    targetEntity.invulnerableTime = 0
    targetEntity.attack(sourceEntity.damageSources().onFire(), damage)
    targetEntity.setRemainingFireTicks(targetEntity.getRemainingFireTicks() - needTicks)
}

RegistryTetraEffectStrategy(
    new TetraEffectStrategyModel('kubejs:flame_strike')
        .addOnlyStrategy('entity_damage_after', FlameStrikeEntityDamageAfter, ['mainhand', 'offhand'])
)