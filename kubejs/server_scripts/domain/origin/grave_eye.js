const GraveEyeSearches = new Set()

ItemEvents.rightClicked('kubejs:grave_eye', event => {
    const level = event.level
    if (level.isClientSide() || String(level.dimension) !== 'infinity:limbo') return
    const player = event.player
    const key = String(player.uuid)
    if (GraveEyeSearches.has(key)) return
    const hand = event.hand
    const item = event.item
    GraveEyeSearches.add(key)
    MAAUtils.locateNearestRandomSpread(level, new $OriginRL('kubejs:sealed_tomb'), player.position(), pos => {
        GraveEyeSearches.delete(key)
        if (!pos || player.isRemoved() || !player.isAlive() || player.level !== level) return
        if (level.getPlayerByUUID(player.uuid) !== player || player.getItemInHand(hand) !== item || item.count !== 1) return
        const dx = pos.x - player.x
        const dz = pos.z - player.z
        const target = dx * dx + dz * dz <= 169 ? MAAUtils.worldgenSurface(level, pos) : pos
        const eye = level.createEntity('kubejs:grave_eye')
        eye.setPos(player.x, player.getEyeY(), player.z)
        eye.setItem(item.copy())
        eye.signalTo(target)
        if (!level.addFreshEntity(eye)) return
        item.shrink(1)
        level.playSound(null, player.x, player.y, player.z, 'minecraft:entity.ender_eye.launch', player.getSoundSource(), 0.6, 0.85)
    })
})
