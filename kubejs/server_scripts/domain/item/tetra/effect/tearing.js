// priority: 500

/**
 * @param {Object} customData
 * @param {Internal.LivingHurtEvent} event
 * @param {TetraEffectSource} effectSource
 */
function TearingEntityDoDamage(customData, event, effectSource) {
    if (!TetraAttackFullCharge(event.source.actual)) return
    if (event.source.getType() == 'generic') return
    const chance = Math.max(0, Math.min(1, effectSource.efficiency / 100))
    if (Math.random() >= chance) return
    const threshold = event.entity.maxHealth * effectSource.level / 1000
    if (threshold <= 0) return
    if (event.amount < threshold) event.amount = threshold
}

RegistryTetraEffectStrategy(
    new TetraEffectStrategyModel('kubejs:tearing')
        .addOnlyStrategy('entity_do_damage', TearingEntityDoDamage, ['mainhand', 'offhand'])
)
