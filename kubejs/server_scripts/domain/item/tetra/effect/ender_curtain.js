// priority: 500

const EnderCurtainNextTime = 'kubejs_ender_curtain_next_time'

/**
 * 次数耗尽不提前刷新。
 * @param {Object} customData
 * @param {Internal.PlayerTickEventJS} event
 * @param {{level: number, efficiency: number}} effectSource
 */
function EnderCurtainPlayerTick(customData, event, effectSource) {
    let player = event.player
    if (!player.isAlive() || effectSource.level <= 0 || effectSource.efficiency <= 0) return
    if (player.level.time < player.persistentData.getLong(EnderCurtainNextTime)) return
    let duration = Math.max(20, Math.round(effectSource.efficiency * 20))
    player.addEffect(new $MobEffectInstance('irons_spellbooks:evasion',
        duration, effectSource.level - 1, false, false, false))
    player.persistentData.putLong(EnderCurtainNextTime, player.level.time + duration)
}

RegistryTetraEffectStrategy(
    new TetraEffectStrategyModel('kubejs:ender_curtain')
        .addOnlyStrategy('player_tick', EnderCurtainPlayerTick, ['curios'])
)
