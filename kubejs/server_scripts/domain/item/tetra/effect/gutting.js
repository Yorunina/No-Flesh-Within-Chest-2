// priority: 500

let GUTTING_DURABILITY_CHANCE = 0.4

/**
 * @param {Object} customData
 * @param {Internal.LootContextJS} event
 * @param {{stack: Internal.ItemStack, level: number, location: string}} effectSource
 */
function GuttingEntityLoot(customData, event, effectSource) {
    let entity = event.entity
    if (!entity || !entity.isLiving()) return
    if (entity.isPlayer()) return
    if (!(entity instanceof $ChestCavityEntity)) return

    if (entity instanceof $AbstractGolem && entity.hasFlag($GolemFlags.RECYCLE)) return

    let killer = /** @type {Internal.LivingEntity} */ (/** @type {unknown} */ (event.killerEntity))
    if (!killer || !killer.isLiving()) return

    GuttingApply(killer, /** @type {Internal.LivingEntity} */ (/** @type {unknown} */ (entity)), event, effectSource)
}

/**
 * 单手剖腹判定与结算
 * @param {Internal.LivingEntity} killer 击杀者
 * @param {Internal.LivingEntity} entity 被击杀实体
 * @param {*} ctx LootJS 上下文（取 loot）
 * @param {{stack: Internal.ItemStack, level: number}} effectSource 效果来源
 */
function GuttingApply(killer, entity, ctx, effectSource) {
    let stack = effectSource.stack
    if (!stack || stack.isEmpty()) return
    /**@type {Internal.ModularItem} */
    let modularItem = stack.getItem()
    let effectLevel = effectSource.level
    if (effectLevel <= 0) return

    let guaranteed = entity.hasEffect('chestcavity:surgical_anesthesia')
    let chance = effectLevel / 100

    let ccInstance = entity.getChestCavityInstance()
    let inv = $ChestCavityUtil.openChestCavity(ccInstance)

    for (let i = 0; i < inv.containerSize; i++) {
        let organStack = inv.getItem(i)
        if (organStack.isEmpty()) continue
        if (!guaranteed && Math.random() > chance) continue
        inv.removeItemNoUpdate(i)
        ctx.loot.add(organStack)
        if (Math.random() < GUTTING_DURABILITY_CHANCE) {
            modularItem.applyDamage(1, stack, killer)
        }
    }
}

RegistryTetraEffectStrategy(
    new TetraEffectStrategyModel('kubejs:gutting')
        .addOnlyStrategy('entity_loot', GuttingEntityLoot, ['mainhand', 'offhand'])
)
