// priority: 400
const HuntSalvageWeapons = [
    { base: 'stone_sword', part: 'sword/flamberge_blade', variant: 'flamberge_blade/stone', mods: ['blade/burns'], level: 1, forge: PreForgeTypeFlamberge },
    { base: 'stone_sword', part: 'sword/skinning_sickle', variant: 'skinning_sickle/flint', mods: ['sword/debone'], level: 1, forge: PreForgeTypeSkinningSickle },
    { base: 'stone_shovel', part: 'single/tearing_spear', variant: 'tearing_spear/flint', mods: ['single/hook'], level: 1, forge: PreForgeTypeTearingSpear },
    { base: 'stone_axe', part: 'double/gula_scythe_left', variant: 'gula_scythe/stone', mods: ['scythe/devour_blood'], level: 1, forge: PreForgeTypePrimordialCradle }
]

const HuntRations = [
    () => Item.of('bakery:croissant', 8),
    () => Item.of('bakery:bread_with_jam', 7),
    () => Item.of('bakery:vegetable_sandwich', 5)
]

/** @type {Record<string, (random: Internal.RandomSource) => Record<string, (Internal.ItemStack | null)[]>>} */
const HuntSupplyPacks = {
    'kubejs:hunt_salvage_pack': random => {
        const tier = HuntWreckTier(random.nextInt(10))
        return {
            weapon: [CreateHuntWreckGear(random, tier, HuntSalvageWeapons)],
            armor: [CreateHuntWreckGear(random, tier, tier.gear.filter(rule => rule.part.startsWith('armor/')))],
            medic: [Item.of(/** @type {Special.Item} */ (random.nextInt(2) ? 'kubejs:fine_organ_bag' : 'kubejs:rare_organ_bag'))]
        }
    },
    'kubejs:hunt_supply_pack': random => ({
        ration: [HuntRations[random.nextInt(HuntRations.length)]()],
        meal: [
            Item.of(random.nextInt(2) ? 'farm_and_charm:goulash' : 'farm_and_charm:farmer_salad'),
            Item.of(random.nextInt(2) ? 'farm_and_charm:barley_soup' : 'farm_and_charm:potato_soup'),
            Item.of(random.nextInt(2) ? 'farm_and_charm:bacon_with_eggs' : 'farm_and_charm:chicken_wrapped_in_bacon')
        ],
        hunt: [Item.of('minecraft:arrow', 12), Item.of(/** @type {Special.Item} */ ('kubejs:undead_hunt_incense')), Item.of('minecraft:iron_ingot', 2)]
    })
}

/** @param {string} id @param {Internal.RandomSource} random */
function RollHuntSupply(id, random) {
    const groups = HuntSupplyPacks[id](random)
    const roll = new $CompoundTag()
    const names = Object.keys(groups)
    roll.putInt('n', names.length)
    for (let i = 0; i < names.length; i++) {
        let items = groups[names[i]]
        let card = new $CompoundTag()
        card.putString('kind', names[i])
        card.putInt('size', items.length)
        for (let j = 0; j < items.length; j++) {
            let item = items[j]
            if (!item || item.isEmpty()) return null
            card.put('item' + j, /** @type {Internal.CompoundTag & Internal.Tag} */ (item.save(new $CompoundTag())))
        }
        roll.put('card' + i, /** @type {Internal.CompoundTag & Internal.Tag} */ (card))
    }
    return roll
}

Object.keys(HuntSupplyPacks).forEach(id => {
    ItemEvents.rightClicked(/** @type {Special.Item} */ (id), event => {
        const bag = event.item
        if (bag.count != 1) return event.cancel()
        const player = /** @type {typeof event.player & Internal.ServerPlayer} */ (event.player)
        const saved = bag.getTagElement('SupplyRoll')
        const data = saved || RollHuntSupply(id, event.level.getRandom())
        function unavailable() {
            let message = Text.translatable('hunt_supply.unavailable')
            player.tell(/** @type {typeof message & net.minecraft.network.chat.Component} */ (message))
            event.cancel()
        }
        if (!data) return unavailable()
        if (!saved) bag.getOrCreateTag().put('SupplyRoll', /** @type {Internal.CompoundTag & Internal.Tag} */ (data))
        const choices = []
        for (let i = 0; i < data.getInt('n'); i++) {
            let card = data.getCompound('card' + i)
            let items = []
            for (let j = 0; j < card.getInt('size'); j++) {
                let item = $ItemStack.of(card.getCompound('item' + j))
                if (item.isEmpty()) return unavailable()
                items.push(item)
            }
            if (!items.length) return unavailable()
            choices.push(items)
        }
        OfferItemDraft(player, event.hand, bag, choices, 1, 'supply_draft_open', data.copy())
        event.cancel()
    })
})
