// priority: 500

/**
 * 攻击时先耗尽主手武器剩余耐久，再移除武器；伤害按本次消耗的耐久度放大。
 * @param {Object} customData
 * @param {Internal.LivingHurtEvent} event
 * @param {Object} effectSource
 */
function OneTurnOneKillEntityDamageFirst(customData, event, effectSource) {
    if (!event || event.amount <= 0 || effectSource.level <= 0) return

    const sourceEntity = event.source.actual
    if (!sourceEntity || !sourceEntity.isLiving()) return
    if (!TetraAttackIsMelee(event, sourceEntity) || !TetraAttackFullCharge(event, sourceEntity)) return

    const weapon = sourceEntity.mainHandItem
    if (!weapon || weapon.isEmpty()) return

    const maxDamage = weapon.getMaxDamage()
    const damageValue = weapon.getDamageValue()
    const consumedDurability = maxDamage - damageValue
    if (consumedDurability <= 0) return

    weapon.getItem().applyDamage(consumedDurability, weapon, sourceEntity)
    event.amount = event.amount * consumedDurability
    weapon.setCount(0)
}

RegistryTetraEffectStrategy(
    new TetraEffectStrategyModel('kubejs:one_turn_one_kill')
        .addOnlyStrategy('entity_damage_first', OneTurnOneKillEntityDamageFirst, ['mainhand'])
)
