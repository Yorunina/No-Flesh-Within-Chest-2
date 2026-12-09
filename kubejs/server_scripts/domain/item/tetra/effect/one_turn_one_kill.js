// priority: 500

/**
 * 造成伤害前按主手武器剩余耐久度放大伤害，并立即耗尽移除武器。
 * @param {Object} customData
 * @param {Internal.LivingHurtEvent} event
 * @param {{stack: Internal.ItemStack, level: number, efficiency: number, location: string}} effectSource
 */
function OneTurnOneKillEntityDamageFirst(customData, event, effectSource) {
    if (!event || event.amount <= 0 || effectSource.level <= 0) return

    const sourceEntity = event.source.actual
    if (sourceEntity.isPlayer() && !TetraAttackFullCharge(event, sourceEntity)) return

    const weapon = effectSource.stack
    if (!weapon || weapon.isEmpty()) return

    const consumedDurability = weapon.getMaxDamage() - weapon.getDamageValue()
    if (consumedDurability <= 0) return

    event.amount = event.amount * consumedDurability
    weapon.getItem().applyDamage(consumedDurability, weapon, sourceEntity)
    weapon.setCount(0)
}

RegistryTetraEffectStrategy(
    new TetraEffectStrategyModel('kubejs:one_turn_one_kill')
        .addOnlyStrategy('entity_damage_first', OneTurnOneKillEntityDamageFirst, ['mainhand'])
)
