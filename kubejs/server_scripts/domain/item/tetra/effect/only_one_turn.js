// priority: 500

/**
 * 造成一次有效近战伤害后耗尽并移除主手武器，不修改本次伤害。
 * @param {Object} customData
 * @param {Internal.LivingDamageEvent} event
 * @param {Object} effectSource
 */
function OnlyOneTurnEntityFinalDamage(customData, event, effectSource) {
    if (!event || event.amount <= 0 || effectSource.level <= 0) return

    const sourceEntity = event.source.actual
    if (!sourceEntity || !sourceEntity.isLiving()) return
    if (!TetraAttackIsMelee(event, sourceEntity) || !TetraAttackFullCharge(event, sourceEntity)) return

    const weapon = sourceEntity.mainHandItem
    if (!weapon || weapon.isEmpty()) return

    weapon.getItem().applyDamage(weapon.getMaxDamage() - weapon.getDamageValue(), weapon, sourceEntity)
    weapon.setCount(0)
}

RegistryTetraEffectStrategy(
    new TetraEffectStrategyModel('kubejs:only_one_turn')
        .addOnlyStrategy('entity_final_damage', OnlyOneTurnEntityFinalDamage, ['mainhand'])
)
