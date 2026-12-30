// priority: 500
/**
 * @param {Object} customData
 * @param {Internal.BlockBrokenEventJS} event
 * @param {{level: number, efficiency: number}} effectSource
 */
function BlockScryBlockBroken(customData, event, effectSource) {
    const player = event.player
    const block = event.block
    const level = event.level
    if (!player || level.isClientSide()) return
    if (!player.isCrouching()) return

    let effectLevel = effectSource.level
    let effectEfficiency = effectSource.efficiency
    if (effectLevel <= 0 && effectEfficiency <= 0) return
    if (!TetraWearHelper.canUseEnergy(player)) return
    if (TetraWearHelper.getCurrent(player) < 1) return

    const radius = Math.floor(2 + 2 * Math.max(0, effectLevel))
    const limit = Math.floor(8 + 4 * Math.max(0, effectEfficiency))
    const targets = BlockFilter.and(BlockFilter.id(block.id), BlockFilter.excluding(block.pos), BlockFilter.not(BlockFilter.isAir()))
    /** @type {Parameters<typeof HighlightBlockPos>[1]} */
    let renderList = []
    BlockQuery.forEachIncludingUnloaded(level, block.pos, radius, targets, limit, pos => {
        renderList.push(new OutlineRenderModel(pos, 0x9f00bb).setTime(level.time + 1200))
    })
    if (!renderList.length) return
    TetraWearHelper.drain(player, 1)
    ClearHighlightPos(player)
    HighlightBlockPos(player, renderList)
}

RegistryTetraEffectStrategy(
    new TetraEffectStrategyModel('kubejs:block_scry')
        .addOnlyStrategy('block_broken', BlockScryBlockBroken, ['mainhand'])
)
