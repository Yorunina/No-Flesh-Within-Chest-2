const GraveEyeSearches = new Set()

function NearestSealedTomb(level, player, tomb) {
    if (!level.structureManager().shouldGenerateStructures()) return null
    const state = level.getChunkSource().getGeneratorState()
    const placements = state.getPlacementsForStructure(tomb.get(0))
    if (placements.isEmpty()) return null
    const placement = placements.get(0)
    const step = placement.spacing()
    const seed = state.getLevelSeed()
    const x = Math.floor(player.x / 16)
    const z = Math.floor(player.z / 16)
    let nearest = null
    let best = Infinity
    // 每区固定一座。原版按区搜索，在分界处可能选中更远的同区墓穴。
    for (let i = -2; i <= 2; i++) {
        for (let j = -2; j <= 2; j++) {
            let chunk = placement.getPotentialStructureChunk(seed, x + i * step, z + j * step)
            let pos = placement.getLocatePos(chunk)
            let dx = pos.x + 0.5 - player.x
            let dz = pos.z + 0.5 - player.z
            let distance = dx * dx + dz * dz
            if (distance < best) {
                best = distance
                nearest = pos
            }
        }
    }
    return nearest
}

ItemEvents.rightClicked('kubejs:grave_eye', event => {
    const level = event.level
    if (level.isClientSide() || String(level.dimension) !== 'infinity:limbo') return
    const player = event.player
    const key = String(player.uuid)
    if (GraveEyeSearches.has(key)) return
    const tomb = MAAUtils.getStructureHolderSet(event.server, new $OriginRL('kubejs:sealed_tomb')).orElse(null)
    if (!tomb) return
    const hand = event.hand
    const item = event.item
    const entrance = NearestSealedTomb(level, player, tomb)
    if (!entrance) return
    const task = $AsyncLocator.locate(level, tomb, entrance, 0, false)
    GraveEyeSearches.add(key)
    task.thenOnServerThread(result => {
        GraveEyeSearches.delete(key)
        if (!result || player.isRemoved() || !player.isAlive() || player.level !== level) return
        if (player.getItemInHand(hand) !== item || item.count !== 1) return
        const pos = result.getFirst()
        if (!pos) return
        const dx = pos.x - player.x
        const dz = pos.z - player.z
        let y = pos.y
        if (dx * dx + dz * dz <= 169) {
            const source = level.getChunkSource()
            y = source.getGenerator().getBaseHeight(pos.x, pos.z, $GraveHeight.WORLD_SURFACE_WG, level, source.randomState())
        }
        const eye = level.createEntity('kubejs:grave_eye')
        eye.setPos(player.x, player.getEyeY(), player.z)
        eye.setItem(item.copy())
        eye.signalTo(new $BlockPos(pos.x, y, pos.z))
        if (!level.addFreshEntity(eye)) return
        item.shrink(1)
        level.playSound(null, player.x, player.y, player.z, 'minecraft:entity.ender_eye.launch', player.getSoundSource(), 0.6, 0.85)
    })
})
