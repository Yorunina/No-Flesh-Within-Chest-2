// priority: 500
/**
 * @param {Object} customData
 * @param {Internal.LivingHurtEvent} event
 */
function OpenWoundEntityDoDamage(customData, event, effectSource) {
    if (effectSource.level <= 0 || effectSource.efficiency <= 0) return

    let target = event.entity
    let gain = Math.round(effectSource.level)
    let duration = Math.round(effectSource.efficiency * 20)
    // Tetra 每跳直接以 amplifier 作为基础伤害；药水显示等级为 amplifier + 1。
    let inst = target.getEffect('tetra:bleeding')
    let amplifier = Math.max(0, gain - 1)
    if (inst) {
        amplifier = inst.getAmplifier() + gain
        if (inst.getDuration() > duration) duration = inst.getDuration()
        target.removeEffect('tetra:bleeding')
    }
    target.potionEffects.add('tetra:bleeding', duration, Math.min(9, amplifier), false, true)
}

RegistryTetraEffectStrategy(
    new TetraEffectStrategyModel('kubejs:open_wound')
        .addOnlyStrategy('entity_damage_first', OpenWoundEntityDoDamage, ['mainhand', 'offhand'])
)
