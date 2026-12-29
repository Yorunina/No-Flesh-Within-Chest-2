// priority: 3000
/**
 * 只抽取抽筋剥骨表，避免再次触发全局战利品修饰器。每轮有产出时才回调一次。
 * @param {Internal.LootContextJS} event
 * @param {number} rolls
 * @param {() => void} [onDrop]
 */
function AddDespoilLoot(event, rolls, onDrop) {
    const entity = event.entity
    const killer = event.killerEntity
    const level = /** @type {Internal.ServerLevel} */ (/** @type {unknown} */ (entity.level))
    const tableId = $DespoilLootModifier['getLootTableId(net.minecraft.resources.ResourceLocation)'](new $OriginRL(entity.type))
    const table = GetLootTable(tableId)
    if (table == $LootTable.EMPTY) return
    const params = new $LootParamsBuilder(level)
        .withParameter($LootContextParams.THIS_ENTITY, entity)
        .withParameter($LootContextParams.DAMAGE_SOURCE, event.damageSource)
        .withParameter($LootContextParams.ORIGIN, entity.position())
        .withOptionalParameter($LootContextParams.KILLER_ENTITY, killer)
        .withOptionalParameter($LootContextParams.DIRECT_KILLER_ENTITY, killer)
        .create($LootContextParamSets.ENTITY)

    let added = false
    const splitter = $LootTable.createStackSplitter(level, stack => {
        if (stack.isEmpty()) return
        event.loot.add(stack)
        added = true
    })
    for (let i = 0; i < rolls; i++) {
        added = false
        table.getRandomItemsRaw(params, splitter)
        if (added && onDrop) onDrop()
    }
}
