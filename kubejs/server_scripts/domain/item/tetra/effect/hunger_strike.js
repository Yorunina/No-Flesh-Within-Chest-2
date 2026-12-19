// priority: 500
/**
 * @param {Object} customData
 * @param {Internal.LivingHurtEvent} event
 * @param {{level: number, efficiency: number}} effectSource
 */
function HungerStrikeEntityDoDamage(customData, event, effectSource) {
    if (event.amount <= 0) return
    /**@type {Player} */
    const sourceEntity = event.source.actual
    if (!sourceEntity || !sourceEntity.isPlayer()) return
    if (!TetraAttackFullCharge(event, sourceEntity)) return
    if (effectSource.efficiency <= 0) return
    if (sourceEntity.getFoodLevel() == 0) {
        sourceEntity.invulnerableTime = 0
        sourceEntity.attack(sourceEntity.damageSources().starve(), sourceEntity.getMaxHealth() * effectSource.efficiency * 0.1)
        return
    }

    if (effectSource.level > 0) sourceEntity.addExhaustion(effectSource.level)
    event.setAmount(event.getAmount() + sourceEntity.getMaxHealth() * effectSource.efficiency * 0.1)
}

RegistryTetraEffectStrategy(
    new TetraEffectStrategyModel('kubejs:hunger_strike')
        .addOnlyStrategy('entity_do_damage', HungerStrikeEntityDoDamage, ['mainhand'], -10)
)