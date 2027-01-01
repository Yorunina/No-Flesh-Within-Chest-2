// priority: 500
/** @param {Internal.ServerPlayer} player */
function GetHuntPendant(player) {
    const stack = HuntEquipped(player, 'necklace')
    const id = String(stack.id)
    let route = id.startsWith('kubejs:') && id.endsWith('_necklace') ? id.slice(7, -9) : ''
    if (route == 'anatomist') route = 'basic'
    return { stack: stack, route: HuntTideConfig.HuntSequences[route] ? route : '' }
}

for (let route of ['headhunter', 'challenger', 'blood_pact']) {
    RegistryCuriosStrategy(new CuriosStrategyModel('kubejs:' + route + '_necklace')
        .addStrategy('player_tick', (data, event) => {
            let player = event.player
            if (player.age % 20 != 0 || player.level.dimension != ROGUE_HUNT_DIM || !IsLiveHunter(player)) return
            let pendant = GetHuntPendant(player)
            if (!pendant.route) return
            let tide = pendant.stack.getTagElement('HuntTide')
            if (tide && tide.contains('queuedFocus')) HuntTryGate(player, pendant, tide)
        }, 0))
}
