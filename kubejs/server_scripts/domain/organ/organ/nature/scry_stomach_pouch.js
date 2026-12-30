// priority: 500
RegistryOrgan('kubejs:scry_stomach_pouch').setRank(3)
    .addScore('chestcavity:nutrition', 1)
    .addScore('kubejs:magic_capacity', 2)

/**
* @param {OrganChestCavityUpdateStrategyCustomData} customData
* @param {Internal.NetworkEventJS} event
* @param {Internal.ItemStack} organItem
* @param {number} organIndex
* @param {string} slotType
*/
function ScryStomachPouchKeyActiveOnly(customData, event, organItem, organIndex, slotType) {
    const player = event.player
    const level = event.level
    const chestCavity = player.chestCavityInstance
    const hasRockyKidney = chestCavity.getOrganQueryIndex().hasItem('kubejs:rocky_kidney', true, null)
    let renderList = []
    /** @type {string[]} */
    let revealBlockList = []
    let dropItemList = []
    let contentsItem = GetBundleContents(organItem)
    for (let pItemStack of contentsItem) {
        if (pItemStack.isEmpty()) continue
        let pItem = pItemStack.getItem()
        if (!(pItem instanceof $BlockItem)) continue
        let pBlock = pItem.getBlock()
        if (pBlock.id == 'minecraft:chest') revealBlockList.push('lootr:lootr_chest')
        if (pBlock.id == 'minecraft:barrel') revealBlockList.push('lootr:lootr_barrel')
        revealBlockList.push(pBlock.id)
    }
    if (revealBlockList.length <= 0) return
    const targets = BlockFilter.and(BlockFilter.ids(revealBlockList), BlockFilter.not(BlockFilter.isAir()))
    BlockQuery.forEachIncludingUnloaded(level, player.blockPosition(), [16, 32, 16], targets, 64, (pBlockPos, blockState) => {
        renderList.push(new OutlineRenderModel(pBlockPos, 0xf50000).setTime(level.time + 20 * 60))
        if (!hasRockyKidney) return
        let block = blockState.getBlock()
        if (block.id == 'lootr:lootr_chest' || block.id == 'lootr:lootr_barrel') {
            /**@type {Internal.LootrChestBlockEntity} */
            let blockEntity = level.getBlockEntity(pBlockPos)
            if (blockEntity.getOpeners().contains(player.uuid)) return
            dropItemList = dropItemList.concat(Utils.rollChestLoot(blockEntity.getTable(), player))
        }

        let lootContext = new $LootParamsBuilder(level)
            .withParameter($LootContextParams.ORIGIN, MAAPos.vec(pBlockPos))
            .withParameter($LootContextParams.BLOCK_STATE, blockState)
            .withParameter($LootContextParams.THIS_ENTITY, player)
            .withParameter($LootContextParams.TOOL, player.getMainHandItem())
        dropItemList = dropItemList.concat(blockState.getDrops(lootContext))
        level.destroyBlock(pBlockPos, false, player)
    })
    if (dropItemList.length > 0) {
        SpawnLootAtLocation(level, player.blockPosition(), dropItemList)
    }
    ClearHighlightPos(player)
    HighlightBlockPos(player, renderList)

    player.addItemCooldown(organItem, 20 * 3)
}

RegistryOrganStrategy(
    new OrganStrategyModel('kubejs:scry_stomach_pouch')
        .addOnlyStrategy('key_active', ScryStomachPouchKeyActiveOnly)
)