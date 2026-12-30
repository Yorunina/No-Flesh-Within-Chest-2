// priority: 500

let BLINK_MAX_LIFT = 3
let BLINK_MAX_OFFSET = 5

/**
 * 命中实体时先按高度、再按水平距离尝试，贴地后仍须在范围内。
 * @param {Player} player
 * @param {Internal.Entity} target
 * @returns {Vec3d|null}
 */
function BlinkFindEntityLanding(player, target) {
    let ex = target.getX(), ey = target.getY(), ez = target.getZ()
    let flat = new Vec3d(player.getX() - ex, 0, player.getZ() - ez)
    let horiz = flat.dot(flat) > 1e-4 ? flat.normalize() : new Vec3d(1, 0, 0)
    let boss = target.entityType.is(RelicsBossTagKey) || target.entityType.is(RelicsBossPartTagKey)
    let distances = boss ? [5, 4, 3, 2, 1, 0] : [3, 2, 1, 0, 4, 5]
    let limit = BLINK_MAX_OFFSET * BLINK_MAX_OFFSET
    for (let dy of [0, -1, 1, -2, 2, -3, 3, -4, 4]) {
        for (let d of distances) {
            if (d * d + dy * dy > limit) continue
            let landing = MAAUtils.findSupportedLanding(player, ex + horiz.x() * d, ey + dy, ez + horiz.z() * d)
            if (!landing) continue
            let height = landing.y() - ey
            if (d * d + height * height <= limit) return landing
        }
    }
    return null
}

/**
 * 命中方块时优先上方，侧击且上方受阻时从相邻格起向上找空位，不要求支撑。
 * @param {Player} player
 * @param {Internal.BlockHitResult} result
 * @returns {Vec3d|null}
 */
function BlinkFindBlockLanding(player, result) {
    let pos = result.getBlockPos()
    let face = result.getDirection()
    let start = pos.above(1)
    if (!player.level.hasChunkAt(start)) return null
    if (face != $Direction.UP && !player.level.getBlockState(start).isAir()) {
        if (face == $Direction.DOWN) return null
        start = pos.relative(face)
    }
    let x = start.x + 0.5, z = start.z + 0.5
    for (let dy = 0; dy <= BLINK_MAX_LIFT; dy++) {
        let y = start.y + dy
        if (MAAUtils.canTeleportTo(player, x, y, z, false)) return new Vec3d(x, y, z)
    }
    return null
}

/**
 * @param {Object} customData
 * @param {Internal.ProjectileImpactEvent} event
 * @param {{level: number, efficiency: number, location: string}} effectSource
 */
function BlinkProjectileImpact(customData, event, effectSource) {
    let projectile = event.projectile
    if (!projectile) return
    if (projectile instanceof $TetraThrownModularItemEntity && effectSource.location != 'projectile') return
    let result = event.rayTraceResult
    if (!result) return

    let player = projectile.getOwner()
    if (!player || !player.isPlayer() || !player.level.equals(projectile.level)) return
    let projectileData = projectile.persistentData
    if (projectileData.getBoolean('kubejs:blink_fired') || effectSource.level <= 0) return
    projectileData.putBoolean('kubejs:blink_fired', true)
    if (player.isCrouching()) return

    let landing = null
    if (result.type == $HitResultType.ENTITY) {
        let target = result.getEntity()
        if (target != player) landing = BlinkFindEntityLanding(player, target)
    } else if (result.type == $HitResultType.BLOCK) {
        landing = BlinkFindBlockLanding(player, result)
    }
    if (!landing) return
    let from = player.position()
    player.teleportTo(landing.x(), landing.y(), landing.z())
    if (effectSource.efficiency >= 1) {
        for (let pos of [from, landing]) {
            player.level.spawnParticles($ParticleTypes.PORTAL, true, pos.x(), pos.y() + 0.5, pos.z(), 0.5, 0.6, 0.5, 30, 0.05)
        }
    }
}

RegistryTetraEffectStrategy(
    new TetraEffectStrategyModel('kubejs:blink')
        .addOnlyStrategy('projectile_impact', BlinkProjectileImpact, ['projectile', 'mainhand'])
)
