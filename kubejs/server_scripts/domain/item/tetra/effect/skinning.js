// priority: 500

let SKINNING_DURABILITY_COST = 1

/**
 * @param {Object} customData
 * @param {Internal.LootContextJS} event
 * @param {{stack: Internal.ItemStack, level: number, efficiency: number, location: string}} effectSource
 */
function SkinningEntityLoot(customData, event, effectSource) {
    let entity = event.entity
    if (!entity || !entity.isLiving()) return

    let killer = /** @type {Internal.LivingEntity} */ (/** @type {unknown} */ (event.killerEntity))
    if (!killer || !killer.isLiving()) return

    SkinningApply(killer, /** @type {Internal.LivingEntity} */ (/** @type {unknown} */ (entity)), event, effectSource)
}

/**
 * 单手剥皮判定与结算
 * @param {Internal.LivingEntity} killer 击杀者
 * @param {Internal.LivingEntity} entity 被击杀实体
 * @param {*} ctx LootJS 上下文（取 damageSource 与 loot）
 * @param {{stack: Internal.ItemStack, level: number, efficiency: number}} effectSource 效果来源
 */
function SkinningApply(killer, entity, ctx, effectSource) {
    let stack = effectSource.stack
    if (!stack || stack.isEmpty()) return
    /**@type {Internal.ModularItem} */
    let modularItem = stack.getItem()
    let effectLevel = effectSource.level
    if (effectLevel <= 0) return
    let effectEfficiency = effectSource.efficiency
    if (effectEfficiency <= 0) return

    // 与材料、打磨和属性条一致：level 为尝试次数，efficiency 为概率百分数。
    let chance = effectEfficiency / 100
    let rolls = 0
    for (let i = 0; i < effectLevel; i++) {
        if (Math.random() < chance) rolls++
    }
    if (rolls <= 0) return

    AddDespoilLoot(ctx, rolls, () => modularItem.applyDamage(SKINNING_DURABILITY_COST, stack, killer))
}

RegistryTetraEffectStrategy(
    new TetraEffectStrategyModel('kubejs:skinning')
        .addOnlyStrategy('entity_loot', SkinningEntityLoot, ['mainhand', 'offhand'])
)
