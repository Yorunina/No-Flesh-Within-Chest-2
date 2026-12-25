// priority: 500

/**
 * 造成伤害前按主手武器剩余耐久度放大伤害，并立即耗尽移除武器。
 * @param {Object} customData
 * @param {Internal.LivingHurtEvent} event
 * @param {TetraEffectSource} effectSource
 */
function OneTurnOneKillEntityDamageFirst(customData, event, effectSource) {
    if (!event || event.amount <= 0 || effectSource.level <= 0) return

    const sourceEntity = event.source.actual
    if (!(sourceEntity instanceof $LivingEntity) || !TetraAttackFullCharge(sourceEntity)) return

    const weapon = sourceEntity.getMainHandItem()
    if (weapon.isEmpty() || !$ItemStack.isSameItemSameTags(weapon, effectSource.stack)) return

    const consumedDurability = weapon.getMaxDamage() - weapon.getDamageValue()
    if (consumedDurability <= 0) return

    const modularItem = /** @type {Internal.ModularItem} */ (weapon.getItem())
    event.amount = event.amount * consumedDurability
    modularItem.applyDamage(consumedDurability, weapon, sourceEntity)
    weapon.setCount(0)
}

RegistryTetraEffectStrategy(
    new TetraEffectStrategyModel('kubejs:one_turn_one_kill')
        .addOnlyStrategy('entity_damage_first', OneTurnOneKillEntityDamageFirst, ['mainhand'])
)
