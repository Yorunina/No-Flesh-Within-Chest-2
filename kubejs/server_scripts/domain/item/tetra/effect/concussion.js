// priority: 500

/**
 * @param {Object} customData
 * @param {Internal.LivingHurtEvent} event
 * @param {TetraEffectSource} effectSource
 */
function ConcussionEntityDoDamage(customData, event, effectSource) {
    if (!TetraAttackFullCharge(event.source.actual)) return
    if (effectSource.level <= 0 || effectSource.efficiency <= 0) return
    const targetEntity = event.entity
    if (targetEntity.getEffect('cataclysm:stun')) return
    if (Math.random() >= effectSource.level / 100) return

    targetEntity.potionEffects.add('cataclysm:stun', Math.round(effectSource.efficiency * 20), 0, false, true)
}

RegistryTetraEffectStrategy(
    new TetraEffectStrategyModel('kubejs:concussion')
        .addOnlyStrategy('entity_do_damage', ConcussionEntityDoDamage, ['mainhand'])
)
