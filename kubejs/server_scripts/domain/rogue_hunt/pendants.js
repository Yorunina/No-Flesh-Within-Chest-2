// priority: 500
RegistryCuriosStrategy(new CuriosStrategyModel('kubejs:basic_necklace')
    .addStrategy('hunt_pendant', data => {
        data.route = 'basic'
        data.onNode = HuntBasicSupply
    }, 0))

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

/** @type {Record<string, string>} */
const HuntTumorMedia = {
    honey: 'create:honey', acid: 'biomancy:acid', rotten: 'kubejs:rotten_nutrients_fluid'
}

/**
 * @param {Internal.ServerPlayer} player
 * @param {number} node
 * @param {Internal.CompoundTag} tide
 */
function HuntTumor(player, node, tide) {
    const medium = node == 3 ? HuntTumorMedia[tide.getString('focus')] : 'kubejs:nutrients_fluid'
    const config = UnformedTumorFluidConfigMap.get(medium)
    const tag = new $CompoundTag()
    const data = config.genOrganData()
    data.merge(config.genPotentialOrganData())
    tag.put('organData', data)
    $HuntField.grant(player, Item.of('kubejs:tumor', tag))
}

/**
 * @param {Internal.ServerPlayer} player
 * @param {number} node
 */
function HuntBasicSupply(player, node) {
    HuntGiveReward(player, ['coins', 'bread', 'iron'][node - 1])
}
