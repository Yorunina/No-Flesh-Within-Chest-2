// priority: 4000

/**
 * 检查目标后尝试催熟，成功时生成粒子；consumeItem 为真时走骨粉物品钩子。
 * @param {Internal.ServerLevel} level
 * @param {BlockPos} pos
 * @param {Internal.LivingEntity} player
 * @param {string} particle
 * @param {boolean} [consumeItem=false]
 * @param {Internal.BlockState} [validState] 仅传入方块查询刚验证过的可催熟状态。
 * @returns {boolean}
 */
function TryBonemeal(level, pos, player, particle, consumeItem, validState) {
    if (!validState && !level.hasChunkAt(pos)) return false
    let state = validState || level.getBlockState(pos)
    let block = state.block
    if (!(block instanceof $BonemealableBlock)) return false
    if (!validState && !block.isValidBonemealTarget(level, pos, state, false)) return false
    let applied = false
    if (consumeItem) {
        applied = $BoneMealItem.applyBonemeal(Item.of('minecraft:bone_meal'), level, pos, player)
    } else if (block.isBonemealSuccess(level, level.random, pos, state)) {
        block.performBonemeal(level, level.random, pos, state)
        applied = true
    }
    if (!applied) return false
    SpawnBonemealParticles(level, pos, particle)
    return true
}

/**
 * @param {Internal.Level | Internal.ServerLevel} level
 * @param {BlockPos} pos
 * @param {string} particle
 */
function SpawnBonemealParticles(level, pos, particle) {
    level.spawnParticles(particle, true, pos.x + 0.2, pos.y + 0.3, pos.z - 0.4, 0, 0.1, 0, 2, 0)
    level.spawnParticles(particle, true, pos.x + 0.1, pos.y + 0.2, pos.z + 0.3, 0, 0.1, 0, 2, 0)
}
