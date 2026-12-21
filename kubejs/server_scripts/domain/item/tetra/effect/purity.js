// priority: 500

/**
 * @param {Object} customData
 * @param {Internal.LivingHurtEvent} event
 * @param {TetraEffectSource} effectSource
 */
function PurityEntityDoDamage(customData, event, effectSource) {
    if (event.amount <= 0) return
    if (!TetraAttackFullCharge(event.source.actual)) return
    if (effectSource.level <= 0 || effectSource.efficiency <= 0) return
    if (Math.random() >= effectSource.level / 100) return

    const target = event.entity
    const inst = RandomGet(target.getActiveEffects().toArray())
    if (!inst) return

    const duration = inst.getDuration()
    const effectDamage = duration < 0
        ? target.maxHealth * 0.1
        : (inst.getAmplifier() + 1) * (duration / 20) * effectSource.efficiency / 10
    target.removeEffect(inst.effect)
    if (event.amount < effectDamage) event.amount = effectDamage
}

RegistryTetraEffectStrategy(
    new TetraEffectStrategyModel('kubejs:purity')
        .addOnlyStrategy('entity_do_damage', PurityEntityDoDamage, ['mainhand'], -10)
)
