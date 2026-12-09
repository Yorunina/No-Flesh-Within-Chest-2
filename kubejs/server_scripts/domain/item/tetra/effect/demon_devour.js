// priority: 500

let DEMON_CURSE_EFFECT_ID = 'kubejs:demon_curse'

/**
 * @param {Object} customData
 * @param {Internal.HurtEnemyEventJS} event
 */
function DemonDevourItemHurtEnemy(customData, event, effectSource) {
    let sourceEntity = event.attacker
    if (sourceEntity.isPlayer() && sourceEntity.isCreative()) return
    if (!event.stack.equals(effectSource.stack)) return
    if (effectSource.level <= 0 || effectSource.efficiency <= 0) return
    let amplifier = Math.max(0, Math.round(effectSource.level) - 1)
    let duration = Math.round(effectSource.efficiency * 20)
    let inst = sourceEntity.getEffect(DEMON_CURSE_EFFECT_ID)
    if (inst) {
        inst.setDuration(duration)
    } else {
        sourceEntity.potionEffects.add(DEMON_CURSE_EFFECT_ID, duration, amplifier, false, true)
        inst = sourceEntity.getEffect(DEMON_CURSE_EFFECT_ID)
        if (inst) inst.setDuration(duration)
    }
    sourceEntity.persistentData.putBoolean('kubejs_curse_hud_dirty', true)
}

RegistryTetraEffectStrategy(
    new TetraEffectStrategyModel('kubejs:demon_devour')
        .addOnlyStrategy('item_hurt_enemy', DemonDevourItemHurtEnemy, ['mainhand'])
)
