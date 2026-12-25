// priority: 500
RegistryOrgan('kubejs:cloud_sac')
    .addScore('chestcavity:speed', 1)
    .addScore('chestcavity:breath_recovery', 1)
    .setCanSpawn(false)

/**
 * @param {Internal.ServerLevel} level
 * @param {BlockPos} center
 */
function SpreadCloudPlatform(level, center) {
    const cloud = Block.id('kubejs:cloud_platform').getBlockState()
    const border = level.getWorldBorder()
    const expires = level.time + 300
    let placed = false
    for (let dx = -1; dx <= 1; dx++) {
        for (let dz = -1; dz <= 1; dz++) {
            let pos = center.offset(dx, 0, dz)
            if (level.isOutsideBuildHeight(pos) || pos.x < border.getMinX() || pos.x + 1 > border.getMaxX()
                || pos.z < border.getMinZ() || pos.z + 1 > border.getMaxZ()
                || !level.hasChunkAt(pos) || !level.isEmptyBlock(pos)) continue
            let bounds = AABB.of(pos.x, pos.y, pos.z, pos.x + 1, pos.y + 1, pos.z + 1)
            let occupied = false
            level.getEntitiesWithin(bounds).forEach(entity => {
                if (entity.isLiving() && !entity.isSpectator()) occupied = true
            })
            if (occupied || !level.setBlockAndUpdate(pos, cloud)) continue
            let be = level.getBlockEntity(pos)
            be.data.putLong('expires', expires)
            be.setChanged()
            placed = true
        }
    }
    if (placed) level.sendParticles($ParticleTypes.CLOUD, center.x + 0.5, center.y + 1, center.z + 0.5, 16, 0.9, 0.1, 0.9, 0.04)
    return placed
}

/**
 * @param {Internal.LivingEntity} entity
 * @param {Internal.Vec3d} start
 * @param {Internal.Vec3d} end
 * @returns {Internal.LivingEntity | null}
 */
function CloudPuffTarget(entity, start, end) {
    const area = AABB.of(start.x(), start.y(), start.z(), end.x(), end.y(), end.z()).inflate(0.25)
    let nearest = null
    let distance = Infinity
    entity.level.getEntitiesWithin(area).forEach(target => {
        if (target == entity || !target.isLiving() || !target.isAlive() || target.isSpectator()) return
        let bounds = target.getBoundingBox().inflate(0.2)
        let hit = bounds.clip(start, end)
        if (!hit.isPresent() && !bounds.contains(start)) return
        let d = bounds.contains(start) ? 0 : start.distanceTo(hit.get())
        if (d < distance) {
            nearest = target
            distance = d
        }
    })
    return nearest
}

/**
 * @param {Internal.LivingEntity} entity
 * @param {boolean} makePlatform
 */
function ExhaleCloud(entity, makePlatform) {
    const level = entity.level
    const motion = entity.getLookAngle().scale(1.5)
    function advance(start, steps) {
        if (!entity.isAlive() || entity.level != level) return
        let end = start.add(motion)
        if (!level.hasChunkAt($BlockPos.containing(end))) return
        let hit = level.clip(new $ClipContext(start, end, 'collider', 'none', entity))
        let point = hit.getLocation()
        level.sendParticles($ParticleTypes.CLOUD, point.x(), point.y(), point.z(), 4, 0.12, 0.12, 0.12, 0.01)
        if (!makePlatform) {
            let victim = CloudPuffTarget(entity, start, point)
            if (victim) {
                victim.potionEffects.add('minecraft:levitation', 16, 0)
                return
            }
        }
        if (hit.type == $HitResultType.BLOCK) {
            if (makePlatform) SpreadCloudPlatform(level, hit.getBlockPos().relative(hit.getDirection()))
        } else if (steps == 1) {
            if (makePlatform) SpreadCloudPlatform(level, $BlockPos.containing(end))
        } else {
            level.server.scheduleInTicks(1, () => advance(end, steps - 1))
        }
    }
    advance(entity.getEyePosition(), 12)
}

/**
 * @param {OrganChestCavityUpdateStrategyCustomData} customData
 * @param {Internal.NetworkEventJS} event
 * @param {Internal.ItemStack} organItem
 */
function CloudSacKeyActive(customData, event, organItem) {
    const player = event.player
    if (player.isShiftKeyDown()) {
        if (!SpreadCloudPlatform(event.level, player.blockPosition().below())) return
    } else {
        ExhaleCloud(player, true)
    }
    player.addItemCooldown(organItem, 160)
}

RegistryOrganStrategy(
    new OrganStrategyModel('kubejs:cloud_sac')
        .addOnlyStrategy('key_active', CloudSacKeyActive)
)

BlockEvents.rightClicked('kubejs:cloud_platform', event => {
    event.player.getOpenInventory().broadcastFullState()
    event.cancel()
})
