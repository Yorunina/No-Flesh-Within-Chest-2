// priority: 500
/**
 * 在器官结算前执行，保留本效果的物品读取时机。
 * @param {Object} customData
 * @param {Internal.LivingHurtEvent} event
 * @param {TetraEffectSource} effectSource
 */
function BurnsEntityDoDamage(customData, event, effectSource) {
    if (!TetraAttackFullCharge(event.source.actual)) return
    if (effectSource.efficiency <= 0 || effectSource.level <= 0) return
    const targetEntity = event.entity
    if (effectSource.level >= 10) {
        targetEntity.setRemainingFireTicks(targetEntity.getRemainingFireTicks() + Math.floor(effectSource.efficiency * (effectSource.level / 10)) * 20)
    } else if (effectSource.level * 10 > Math.random() * 100) {
        targetEntity.setRemainingFireTicks(targetEntity.getRemainingFireTicks() + effectSource.efficiency * 20)
    }
}

RegistryTetraEffectStrategy(
    new TetraEffectStrategyModel('kubejs:burns')
        .addOnlyStrategy('entity_damage_first', BurnsEntityDoDamage, ['mainhand', 'offhand'])
)

