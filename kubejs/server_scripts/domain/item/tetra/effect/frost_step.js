// priority: 500

/**
 * 沿身后扫描，受阻则尝试身前；没有安全落点时返回空值。
 * @param {Player} player
 * @param {number} distance
 * @returns {Vec3d|null}
 */
function FrostStepFindLanding(player, distance) {
    if (!isFinite(distance) || distance < 0.25) return null
    let look = player.getLookAngle()
    let length = look.horizontalDistance()
    let horizontal = isFinite(length) && length >= 0.0001
    let bx = horizontal ? -look.x() / length : 0
    let bz = horizontal ? -look.z() / length : 1
    let baseY = Math.floor(player.y)
    let scan = (direction, limit) => {
        let landing = null
        for (let step = 0.25; step <= limit + 0.000001; step += 0.25) {
            let x = player.x + bx * step * direction
            let z = player.z + bz * step * direction
            if (!MAAUtils.canTeleportTo(player, x, player.y, z, false)) break
            let blockX = Math.floor(x), blockZ = Math.floor(z)
            if (player.level.getBlock(blockX, baseY, blockZ).id == 'minecraft:lava') break
            for (let y = baseY + 1; y >= baseY - 2; y--) {
                let candidate = MAAUtils.findSupportedLanding(player, x, y, z)
                if (candidate && player.level.getBlock(blockX, Math.floor(candidate.y()), blockZ).id != 'minecraft:lava') {
                    landing = candidate
                    break
                }
            }
        }
        return landing
    }
    return scan(1, distance) || scan(-1, Math.min(1.5, distance))
}

/**
 * AttributesLib 成功闪避后生成冰分身并尝试安全后撤。
 */
function FrostStepDamageDodge(customData, event, effectSource) {
    let player = event.entity
    if (!player.isPlayer() || effectSource.level <= 0) return
    let now = Date.now()
    let data = player.persistentData
    if (data.contains('kubejs:frost_step_cd') && now - data.getLong('kubejs:frost_step_cd') < 500) return
    data.putLong('kubejs:frost_step_cd', now)
    let clone = new $FrozenHumanoid(player.level, player)
    clone.setShatterDamage(5)
    clone.setDeathTimer(effectSource.level * 20)
    player.level.addFreshEntity(clone)
    $ISSUtils.performTaunt(clone, 10, entity => entity != player)
    let landing = FrostStepFindLanding(player, effectSource.efficiency)
    if (!landing) return
    let spell = SpellRegistry['getSpell(java.lang.String)']('irons_spellbooks:frost_step')
    $ISSUtils.handleSpellTeleport(spell, player, landing)
}

RegistryTetraEffectStrategy(
    new TetraEffectStrategyModel('kubejs:frost_step')
        .addOnlyStrategy('damage_dodge', FrostStepDamageDodge)
)
