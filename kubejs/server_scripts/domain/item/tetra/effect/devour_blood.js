// priority: 500
/**
 * 直接近战命中后恢复攻击者的饱和度。
 * @param {Object} customData
 * @param {Internal.HurtEnemyEventJS} event
 */
function DevourBloodItemHurtEnemy(customData, event, effectSource) {
    /**@type {Player} */
    const sourceEntity = event.attacker
    if (!sourceEntity.isPlayer() || !IsFullChargeAttck(sourceEntity)) return
    if (!event.stack.equals(effectSource.stack)) return
    if (effectSource.efficiency <= 0 || effectSource.level <= 0) return

    if (Math.random() > effectSource.level * 0.025) return
    const foodData = sourceEntity.getFoodData()
    const saturationLevel = foodData.getSaturationLevel()
    const foodLevel = foodData.getFoodLevel()
    if (saturationLevel >= foodLevel) return
    foodData.setSaturation(Math.min(foodLevel, saturationLevel + effectSource.efficiency * 0.1))
}

RegistryTetraEffectStrategy(
    new TetraEffectStrategyModel('kubejs:devour_blood')
        .addOnlyStrategy('item_hurt_enemy', DevourBloodItemHurtEnemy, ['mainhand'])
)
