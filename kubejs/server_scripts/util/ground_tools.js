// priority: 3000

/**
 * 在中心支撑块附近一次性散布可拔取的工具。只检查已加载区域，返回实际生成的实体。
 * @param {Internal.ServerLevel} level
 * @param {BlockPos} center
 * @param {number} radius
 * @param {number} count
 * @param {(index: number, pos: BlockPos) => Internal.ItemStack} makeStack 生成一件新工具，不从背包扣除
 */
function ScatterGroundTools(level, center, radius, count, makeStack) {
    /** @type {Internal.Entity[]} */
    let tools = []
    if (!Number.isFinite(radius) || radius < 0 || !Number.isInteger(count) || count <= 0) return tools
    let visited = new Set()
    let border = level.getWorldBorder()
    let reach = Math.floor(radius)
    let width = reach * 2 + 1
    for (let attempt = 0; attempt < count * 10 && tools.length < count && visited.size < width * width; attempt++) {
        let dx = Math.floor(Math.random() * width) - reach
        let dz = Math.floor(Math.random() * width) - reach
        let key = dx * width + dz
        if (visited.has(key)) continue
        visited.add(key)
        if (dx * dx + dz * dz > radius * radius) continue

        let pos = new $BlockPos(center.x + dx, center.y + 2, center.z + dz)
        if (!level.hasChunkAt(pos) || pos.x < border.getMinX() || pos.x + 1 > border.getMaxX()
            || pos.z < border.getMinZ() || pos.z + 1 > border.getMaxZ()) continue
        while (pos.y >= center.y - 2 && level.isEmptyBlock(pos)) pos = pos.atY(pos.y - 1)
        let above = pos.atY(pos.y + 1)
        if (pos.y < center.y - 2 || level.isOutsideBuildHeight(above) || !level.isEmptyBlock(above)) continue
        if (!level.getFluidState(pos).isEmpty()) continue
        let box = AABB.of(pos.x, pos.y + 1, pos.z, pos.x + 1, pos.y + 2, pos.z + 1)
        if (!level.getEntitiesWithin(box).isEmpty()) continue

        let stack = makeStack(tools.length, pos)
        if (!stack) break
        let entity = MAAUtils.spawnGroundTool(level, stack, pos, Math.random() * 360)
        if (entity) tools.push(entity)
    }
    return tools
}
