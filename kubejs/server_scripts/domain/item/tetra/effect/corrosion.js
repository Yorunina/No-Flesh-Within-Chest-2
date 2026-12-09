// priority: 500
/**
 * @param {Object} customData
 * @param {Internal.LivingHurtEvent} event
 */
function CorrosionEntityDoDamage(customData, event, effectSource) {
    if (effectSource.level <= 0 || effectSource.efficiency <= 0) return

    let target = event.entity
    let gain = Math.round(effectSource.level)
    let duration = Math.round(effectSource.efficiency * 20)
    let inst = target.getEffect('biomancy:corrosive')
    let amplifier = Math.max(0, gain - 1)
    if (inst) {
        amplifier = inst.getAmplifier() + gain
        if (inst.getDuration() > duration) duration = inst.getDuration()
        target.removeEffect('biomancy:corrosive')
    }
    target.potionEffects.add('biomancy:corrosive', duration, Math.min(9, amplifier), false, true)
}

RegistryTetraEffectStrategy(
    new TetraEffectStrategyModel('kubejs:corrosion')
        .addOnlyStrategy('entity_damage_first', CorrosionEntityDoDamage, ['mainhand', 'offhand'])
)
