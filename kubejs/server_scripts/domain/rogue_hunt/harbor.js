// priority: 500
const HuntHarborCounter = 'minecraft:waxed_cut_copper'
/** @typedef {string | (() => Internal.ItemStack[])} HuntHarborGoods */
/** @type {Record<string, {name: string, goods: HuntHarborGoods, price: number, hint: string}>} */
const HuntHarborStalls = {}

/**
 * @param {string} address
 * @param {number} price
 * @param {string} name
 * @param {HuntHarborGoods} goods
 * @param {string} [hint]
 */
function HuntHarborAdd(address, price, name, goods, hint) {
    HuntHarborStalls[address] = {
        name: name, goods: goods, price: price, hint: hint || 'hunt.kubejs.hint.payment'
    }
}

HuntHarborAdd('shelter_b:-1,8', 12, 'hunt_caravan.swift', () => [Item.of('minecraft:potion', { Potion: 'minecraft:long_swiftness' })])
HuntHarborAdd('shelter_b:2,8', 18, 'hunt_caravan.fire', () => [Item.of('minecraft:potion', { Potion: 'minecraft:long_fire_resistance' })])
HuntHarborAdd('shelter_b:5,8', 14, 'hunt_caravan.arrows', () => [Item.of('minecraft:spectral_arrow', 32)])

HuntHarborAdd('landing:22,6', 2, 'hunt.kubejs.stall.bread', () => [Item.of('minecraft:bread', 3)])
HuntHarborAdd('arsenal:-7,-2', 12, 'hunt.kubejs.stall.iron_helmet', 'minecraft:iron_helmet')
HuntHarborAdd('arsenal:-5,-2', 20, 'hunt.kubejs.stall.iron_chestplate', 'minecraft:iron_chestplate')
HuntHarborAdd('arsenal:-3,-2', 16, 'hunt.kubejs.stall.iron_leggings', 'minecraft:iron_leggings')
HuntHarborAdd('arsenal:-1,-2', 10, 'hunt.kubejs.stall.iron_boots', 'minecraft:iron_boots')
HuntHarborAdd('arsenal:1,-2', 12, 'hunt.kubejs.stall.bow_bundle', () => [Item.of('minecraft:bow'), Item.of('minecraft:arrow', 24)])
HuntHarborAdd('arsenal:3,-2', 8, 'hunt.kubejs.stall.shield', 'minecraft:shield')
HuntHarborAdd('arsenal:5,-2', 5, 'hunt.kubejs.stall.arrows', () => [Item.of('minecraft:arrow', 32)])
HuntHarborAdd('arsenal:7,-2', 8, 'hunt.kubejs.stall.iron_sword', 'minecraft:iron_sword')
// 与本包 kubejs/data/tetra/recipes/hammer/stone.json 的石锤模块一致。
HuntHarborAdd('arsenal:1,2', 8, 'hunt.kubejs.stall.hammer', () => [Item.of('tetra:modular_double', {
    id: '78b6924d-3506-43be-a1e7-9ae990c38570',
    'double/head_left': 'double/mallet_left', 'double/mallet_left_material': 'mallet/stone',
    'double/head_right': 'double/butt_right', 'double/butt_right_material': 'butt/stone',
    'double/handle': 'double/basic_handle', 'double/basic_handle_material': 'basic_handle/stick'
})], 'hunt.kubejs.hint.hammer')
HuntHarborAdd('landing:22,10', 6, 'hunt.kubejs.stall.materials', () => [Item.of('minecraft:cobblestone', 6), Item.of('minecraft:stick', 6),
    Item.of('minecraft:oak_planks', 6), Item.of('minecraft:string', 3), Item.of('minecraft:leather', 2)])

HuntHarborAdd('arsenal:7,2', 4, 'hunt.kubejs.stall.iron_ingot', 'minecraft:iron_ingot')
HuntHarborAdd('guild:-7,-2', 10, 'hunt.kubejs.stall.undead_hunt_incense', 'kubejs:undead_hunt_incense')
HuntHarborAdd('guild:-5,-2', 18, 'hunt.kubejs.stall.brood_hunt_incense', 'kubejs:brood_hunt_incense')
HuntHarborAdd('guild:-3,-2', 16, 'hunt.kubejs.stall.pillager_hunt_incense', 'kubejs:pillager_hunt_incense')
HuntHarborAdd('guild:-1,-2', 14, 'hunt.kubejs.stall.wilden_hunt_incense', 'kubejs:wilden_hunt_incense')
HuntHarborAdd('guild:1,-2', 20, 'hunt.kubejs.stall.vindicator_hunt_incense', 'kubejs:vindicator_hunt_incense')
HuntHarborAdd('guild:3,-2', 26, 'hunt.kubejs.stall.nether_hunt_incense', 'kubejs:nether_hunt_incense')
HuntHarborAdd('guild:5,-2', 28, 'hunt.kubejs.stall.occult_hunt_incense', 'kubejs:occult_hunt_incense')
HuntHarborAdd('guild:7,-2', 30, 'hunt.kubejs.stall.construct_hunt_incense', 'kubejs:construct_hunt_incense')
HuntHarborAdd('guild:-7,2', 20, 'hunt.kubejs.stall.rank_savings_jar', 'kubejs:rank_savings_jar')
HuntHarborAdd('guild:-5,2', 20, 'hunt.kubejs.stall.health_savings_jar', 'kubejs:health_savings_jar')
HuntHarborAdd('guild:-3,2', 20, 'hunt.kubejs.stall.armor_savings_jar', 'kubejs:armor_savings_jar')
HuntHarborAdd('guild:-1,2', 20, 'hunt.kubejs.stall.attack_savings_jar', 'kubejs:attack_savings_jar')
HuntHarborAdd('guild:1,2', 50, 'hunt.kubejs.stall.mutated_savings_jar', () => [CreateMutatedSavingsJar()])
HuntHarborAdd('guild:3,2', 30, 'hunt.kubejs.stall.headhunter_necklace', 'kubejs:headhunter_necklace', 'hunt.kubejs.hint.headhunter')
HuntHarborAdd('guild:5,2', 35, 'item.kubejs.hunt_seal', 'kubejs:hunt_seal', 'hunt_press.seal.hint')
HuntHarborAdd('guild:7,2', 30, 'hunt.kubejs.stall.challenger_necklace', 'kubejs:challenger_necklace', 'hunt.kubejs.hint.challenger')
HuntHarborAdd('clinic:-6,0', 25, 'item.kubejs.fine_organ_bag', 'kubejs:fine_organ_bag')
HuntHarborAdd('clinic:-4,0', 50, 'item.kubejs.rare_organ_bag', 'kubejs:rare_organ_bag')
HuntHarborAdd('clinic:-2,0', 9, 'hunt.kubejs.stall.chest_opener', 'chestcavity:chest_opener')
HuntHarborAdd('clinic:6,0', 4, 'hunt.kubejs.stall.farmer_salad', () => [Item.of('farm_and_charm:farmer_salad', 2)])
HuntHarborAdd('clinic:-6,4', 9, 'hunt.kubejs.stall.stomach', 'kubejs:stomach')
HuntHarborAdd('clinic:-4,4', 9, 'hunt.kubejs.stall.heart', 'kubejs:heart')
HuntHarborAdd('clinic:-2,4', 9, 'hunt.kubejs.stall.lung', 'kubejs:lung')
HuntHarborAdd('clinic:0,4', 9, 'hunt.kubejs.stall.intestine', 'kubejs:intestine')
HuntHarborAdd('clinic:2,4', 9, 'hunt.kubejs.stall.muscle', 'kubejs:muscle')
HuntHarborAdd('clinic:4,4', 9, 'hunt.kubejs.stall.rib', 'kubejs:rib')

HuntHarborAdd('feast:-6,17', 6, 'hunt.kubejs.stall.steak', () => [Item.of('minecraft:cooked_beef', 4)])
HuntHarborAdd('feast:-2,17', 4, 'hunt.kubejs.stall.vegetable_sandwich', () => [Item.of('bakery:vegetable_sandwich', 2)])
HuntHarborAdd('feast:-6,15', 4, 'hunt.kubejs.stall.potato', () => [Item.of('minecraft:baked_potato', 6)])
HuntHarborAdd('feast:-2,15', 4, 'hunt.kubejs.stall.barley_soup', () => [Item.of('farm_and_charm:barley_soup', 2)])
HuntHarborAdd('feast:-6,13', 19, 'hunt.kubejs.stall.tea', 'create:builders_tea')
HuntHarborAdd('feast:-2,13', 5, 'hunt.kubejs.stall.grilled_bacon_sandwich', () => [Item.of('bakery:grilled_bacon_sandwich', 2)])
HuntHarborAdd('feast:-6,11', 6, 'hunt.kubejs.stall.goulash', () => [Item.of('farm_and_charm:goulash', 2)])
HuntHarborAdd('feast:-2,11', 10, 'hunt.kubejs.stall.chicken_wrapped_in_bacon', () => [Item.of('farm_and_charm:chicken_wrapped_in_bacon', 2)])
HuntHarborAdd('feast:-6,9', 3, 'hunt.kubejs.stall.croissant', () => [Item.of('bakery:croissant', 3)])
HuntHarborAdd('feast:-2,9', 24, 'hunt.kubejs.stall.carrot', () => [Item.of('minecraft:golden_carrot', 4)])
HuntHarborAdd('feast:-6,7', 12, 'hunt.kubejs.stall.farmers_breakfast', 'farm_and_charm:farmers_breakfast')
HuntHarborAdd('feast:-2,7', 480, 'hunt.kubejs.stall.food', 'kubejs:food_organ_bag', 'hunt.kubejs.hint.bag')

HuntHarborAdd('rose:-6,-14', 8, 'hunt.kubejs.stall.roll', () => [Item.of('create:sweet_roll', 3)])
HuntHarborAdd('rose:-2,-14', 8, 'hunt.kubejs.stall.pie', () => [Item.of('minecraft:pumpkin_pie', 3)])
HuntHarborAdd('rose:-6,-6', 13, 'hunt.kubejs.stall.chocolate', () => [Item.of('create:bar_of_chocolate', 3)])
HuntHarborAdd('rose:-6,-13', 16, 'hunt.kubejs.stall.berries', () => [Item.of('create:chocolate_glazed_berries', 4)])
HuntHarborAdd('rose:-2,-13', 38, 'hunt.kubejs.stall.bloom', () => [Item.of('ars_nouveau:magebloom_fiber', 4)])
HuntHarborAdd('rose:-6,-11', 15, 'hunt.kubejs.stall.apple', () => [Item.of('create:honeyed_apple', 3)])
HuntHarborAdd('rose:-2,-11', 48, 'hunt.kubejs.stall.gem', () => [Item.of('ars_nouveau:source_gem', 3)])
HuntHarborAdd('rose:-6,-9', 14, 'hunt.kubejs.stall.flax', () => [Item.of('supplementaries:flax', 6)])
HuntHarborAdd('rose:-2,-9', 45, 'hunt.kubejs.stall.amethyst', () => [Item.of('minecraft:amethyst_shard', 4)])
HuntHarborAdd('rose:-6,-7', 560, 'hunt.kubejs.stall.plant', 'kubejs:plant_organ_bag', 'hunt.kubejs.hint.bag')
HuntHarborAdd('rose:-2,-7', 720, 'hunt.kubejs.stall.rose', 'kubejs:rose_organ_bag', 'hunt.kubejs.hint.bag')

HuntHarborAdd('dynamo:1,19', 38, 'hunt.kubejs.stall.zinc', () => [Item.of('create:zinc_ingot', 4)])
HuntHarborAdd('dynamo:5,19', 64, 'hunt.kubejs.stall.brass', () => [Item.of('create:brass_ingot', 4)])
HuntHarborAdd('dynamo:1,17', 21, 'hunt.kubejs.stall.copper', () => [Item.of('minecraft:copper_ingot', 6)])
HuntHarborAdd('dynamo:5,17', 45, 'hunt.kubejs.stall.gold', () => [Item.of('minecraft:gold_ingot', 3)])
HuntHarborAdd('dynamo:1,15', 125, 'hunt.kubejs.stall.steel', () => [Item.of('cataclysm:black_steel_ingot', 3)])
HuntHarborAdd('dynamo:5,15', 96, 'hunt.kubejs.stall.darkiron', () => [Item.of('graveyard:dark_iron_ingot', 3)])
HuntHarborAdd('dynamo:1,13', 10, 'hunt.kubejs.stall.flint', () => [Item.of('minecraft:flint', 5)])
HuntHarborAdd('dynamo:5,13', 48, 'hunt.kubejs.stall.obsidian', () => [Item.of('minecraft:obsidian', 4)])
HuntHarborAdd('dynamo:1,11', 115, 'hunt.kubejs.stall.diamond', () => [Item.of('minecraft:diamond', 2)])
HuntHarborAdd('dynamo:5,11', 18, 'hunt.kubejs.stall.card', () => [Item.of('create:cardboard', 5)])
HuntHarborAdd('dynamo:1,9', 105, 'hunt.kubejs.stall.flesh', () => [Item.of('kubejs:flesh_ingot', 3)])
HuntHarborAdd('dynamo:5,9', 640, 'hunt.kubejs.stall.machine', 'kubejs:machine_organ_bag', 'hunt.kubejs.hint.bag')

HuntHarborAdd('clinic:0,0', 10, 'hunt.kubejs.stall.honey', () => [Item.of('minecraft:honey_bottle', 2)])
HuntHarborAdd('clinic:2,0', 12, 'hunt.kubejs.stall.milk', 'minecraft:milk_bucket')
HuntHarborAdd('clinic:4,0', 80, 'hunt.kubejs.stall.gapple', 'minecraft:golden_apple')

/** @param {Internal.ItemStack} held */
function HuntCoinValue(held) {
    const index = CoinList.indexOf(String(held.id))
    return index < 0 ? 0 : Math.pow(10, CoinList.length - index - 1)
}

/**
 * @param {Internal.ServerPlayer} player
 * @param {number} price
 * @returns {boolean}
 */
function PayHuntCounter(player, price) {
    const inventory = player.getInventory()
    const coins = []
    let balance = 0
    for (let i = 0; i < 36; i++) {
        let stack = inventory.getItem(i)
        if (stack.isEmpty()) continue
        let value = HuntCoinValue(stack)
        if (!value) continue
        coins.push({ stack: stack, value: value })
        balance += value * stack.count
    }
    if (balance < price) return false
    coins.sort((a, b) => a.value - b.value)
    for (let coin of coins) {
        let spent = Math.min(coin.stack.count, Math.ceil(price / coin.value))
        coin.stack.shrink(spent)
        price -= spent * coin.value
        if (price <= 0) break
    }
    if (price < 0) ConvertMoneyIntoCoinItemList(CoinList, -price).forEach(stack => $HuntField.grant(player, stack))
    return true
}

/**
 * @param {Internal.ServerPlayer} player
 * @param {Internal.BlockPos} pos
 * @returns {boolean}
 */
function HuntHarborBuy(player, pos) {
    if (pos.y != 64 || !IsLiveHunter(player) || player.level.getBlock(pos).id != HuntHarborCounter) return false
    const stall = HuntHarborStalls[String($HuntPavilion.huntAddress(player.level, pos))]
    if (!stall) return false
    let dx = player.x - pos.x - 0.5, dy = player.y - pos.y - 0.5, dz = player.z - pos.z - 0.5
    if (dx * dx + dy * dy + dz * dz > 25) return false
    let held = player.mainHandItem
    let name = Text.translatable(stall.name)
    if (held.isEmpty() || !HuntCoinValue(held)) {
        player.tell(Text.translatable('hunt.kubejs.harbor.quote', name,
            Text.translatable('hunt.kubejs.price.copper', String(stall.price)), Text.translatable(stall.hint)))
        return false
    }
    const goods = stall.goods
    const items = typeof goods == 'string' ? [Item.of(/** @type {Special.Item} */ (goods))] : goods()
    if (items.some(item => item.isEmpty())) return false
    if (!PayHuntCounter(player, stall.price)) {
        player.tell(Text.translatable('hunt.kubejs.harbor.funds', name, String(stall.price)))
        return false
    }
    items.forEach(item => $HuntField.grant(player, item))
    player.tell(Text.translatable('hunt.kubejs.harbor.bought', name))
    return true
}

BlockEvents.rightClicked(HuntHarborCounter, event => {
    let b = event.block
    if (String(event.level.dimension) != ROGUE_HUNT_DIM || b.y != 64) return
    if (event.hand == 'main_hand') HuntHarborBuy(event.player, b.pos)
    event.cancel()
})
