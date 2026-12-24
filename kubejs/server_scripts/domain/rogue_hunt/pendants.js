// priority: 500
RegistryCuriosStrategy(new CuriosStrategyModel('kubejs:headhunter_necklace')
    .addStrategy('hunt_pendant', data => {
        data.route = 'headhunter'
    }))

RegistryCuriosStrategy(new CuriosStrategyModel('kubejs:anatomist_necklace')
    .addStrategy('hunt_pendant', data => {
        data.route = 'anatomist'
        data.onNode = HuntTumor
    }))

RegistryCuriosStrategy(new CuriosStrategyModel('kubejs:challenger_necklace')
    .addStrategy('hunt_pendant', data => {
        data.route = 'challenger'
        data.coinMultiplier = 0.75
        data.onNode = HuntChallenge
    }))

/**
 * @param {Internal.ServerPlayer} player
 * @returns {{stack: Internal.ItemStack, route: string, coinMultiplier: number, onNode: Function | null}}
 */
function GetHuntPendant(player) {
    const stack = HuntEquipped(player, 'necklace')
    const effects = { stack: stack, route: '', coinMultiplier: 1, onNode: null }
    RunHuntCurio(stack, 'hunt_pendant', effects, player)
    return effects
}

/**
 * @param {Internal.ServerPlayer} player
 * @param {number} node
 */
function HuntTumor(player, node) {
    const config = UnformedTumorFluidConfigMap.get('kubejs:nutrients_fluid')
    const tag = new $CompoundTag()
    const visible = config.genOrganData()
    const hidden = config.genPotentialOrganData()
    if (node == 3) visible.merge(hidden)
    else tag.put('potentialOrganData', hidden)
    tag.put('organData', visible)
    $HuntField.grant(player, Item.of(node == 3 ? 'kubejs:tumor' : 'kubejs:unformed_tumor', tag))
}

/**
 * @param {Internal.ServerPlayer} player
 * @param {number} node
 * @param {Internal.ItemStack} stack
 */
function HuntChallenge(player, node, stack) {
    if (node < 3) {
        $HuntField.grant(player, Item.of(node == 1 ? 'kubejs:swarm_specimen' : 'kubejs:heavy_specimen'))
        return
    }
    let tag = stack.getOrCreateTagElement('HuntTide')
    tag.putInt('trials', tag.getInt('trials') + 1)
    player.tell(Text.translatable('hunt.kubejs.challenge.ready', String(tag.getInt('trials'))))
}
