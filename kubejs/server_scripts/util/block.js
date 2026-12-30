// priority: 3000
/**
 * 生成一个随机的Lootr Chest
 * @param {Internal.Level} level 
 * @param {BlockPos} pos 
 * @param {ResourceLocation} table 
 */
function GenLootrChestWithLootTable(level, pos, table) {
    let placementState = Block.getBlock('minecraft:chest').defaultBlockState()
    level.setBlock(pos, placementState, 2)
    $RandomizableContainerBlockEntity.setLootTable(level, level.getRandom(), pos, table)
}

/**
 * 
 * @returns {Internal.BlockState}
 */
function GetPlonkDefaultBlockState() {
    let plonkBlockState = $PlonkRegistryItems.placed_items.getBlock().defaultBlockState()
    return plonkBlockState.setValue(BlockProperties.WATERLOGGED, $Boolean.FALSE)
}