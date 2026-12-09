// priority: 500

/**
 * 造成伤害时耗尽并移除主手武器。
 * @param {Object} customData
 * @param {Internal.LivingHurtEvent} event
 * @param {{stack: Internal.ItemStack, level: number, efficiency: number, location: string}} effectSource
 */
function OnlyOneTurnEntityDamageFirst(customData, event, effectSource) {
    if (!event || event.amount <= 0 || effectSource.level <= 0) return

    const sourceEntity = event.source.actual
    if (sourceEntity.isPlayer() && !TetraAttackFullCharge(event, sourceEntity)) return

    const weapon = effectSource.stack
    if (!weapon || weapon.isEmpty()) return

    const remainingDurability = weapon.getMaxDamage() - weapon.getDamageValue()
    if (remainingDurability > 0) {
        weapon.getItem().applyDamage(remainingDurability, weapon, sourceEntity)
    }
    weapon.setCount(0)
}

RegistryTetraEffectStrategy(
    new TetraEffectStrategyModel('kubejs:only_one_turn')
        .addOnlyStrategy('entity_damage_first', OnlyOneTurnEntityDamageFirst, ['mainhand'])
)
