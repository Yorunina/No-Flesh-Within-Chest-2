// priority: 500

/**
 * 剩余不超过三十秒或被驱散时续期。
 * @param {Object} customData
 * @param {Internal.PlayerTickEventJS} event
 * @param {{level: number}} effectSource
 */
function ProjectionWingsPlayerTick(customData, event, effectSource) {
    let player = event.player
    if (!player.isAlive() || effectSource.level <= 0) return
    let effect = player.getEffect('irons_spellbooks:angel_wings')
    if (!effect || (effect.getDuration() >= 0 && effect.getDuration() <= 600)) {
        player.addEffect(new $MobEffectInstance('irons_spellbooks:angel_wings', 6000, 0, false, false, false))
    }
}

RegistryTetraEffectStrategy(
    new TetraEffectStrategyModel('kubejs:projection_wings')
        .addOnlyStrategy('player_tick', ProjectionWingsPlayerTick, ['curios'])
)
