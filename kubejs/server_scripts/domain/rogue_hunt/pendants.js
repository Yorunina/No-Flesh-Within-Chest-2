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
        data.encounter = HuntChallenge
    }))

/**
 * @param {Internal.ServerPlayer} player
 * @returns {{stack: Internal.ItemStack, route: string, encounter: Function | null, onNode: Function | null}}
 */
function GetHuntPendant(player) {
    const stack = HuntEquipped(player, 'necklace')
    const effects = { stack: stack, route: '', encounter: null, onNode: null }
    RunHuntCurio(stack, 'hunt_pendant', effects, player)
    return effects
}

/**
 * @param {Internal.ServerPlayer} player
 */
function HuntTumor(player) {
    const config = UnformedTumorFluidConfigMap.get('kubejs:nutrients_fluid')
    const tag = new $CompoundTag()
    const data = config.genOrganData()
    data.merge(config.genPotentialOrganData())
    tag.put('organData', data)
    $HuntField.grant(player, Item.of('kubejs:tumor', tag))
}
