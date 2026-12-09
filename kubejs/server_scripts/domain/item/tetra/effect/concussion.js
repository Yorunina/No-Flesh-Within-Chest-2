// priority: 500

/**
 * @param {Object} customData
 * @param {Internal.LivingHurtEvent} event
 * @param {{level: number, efficiency: number}} effectSource
 */
function ConcussionEntityDoDamage(customData, event, effectSource) {
    let sourceEntity = event.source.actual
    let targetEntity = event.entity
    if (sourceEntity.isPlayer() && !TetraAttackFullCharge(event, sourceEntity)) return

    if (effectSource.level <= 0 || effectSource.efficiency <= 0) return
    if (targetEntity.getEffect('cataclysm:stun')) return
    if (Math.random() >= effectSource.level / 100) return

    targetEntity.potionEffects.add('cataclysm:stun', Math.round(effectSource.efficiency * 20), 0, false, true)
}

RegistryTetraEffectStrategy(
    new TetraEffectStrategyModel('kubejs:concussion')
        .addOnlyStrategy('entity_do_damage', ConcussionEntityDoDamage, ['mainhand'])
)
