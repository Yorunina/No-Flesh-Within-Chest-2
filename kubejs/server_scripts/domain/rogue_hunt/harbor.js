// priority: 500
// 柜台位置变更后重建新档模板。
const HuntHarborCounter = 'minecraft:waxed_cut_copper'
const HuntHarborCoin = 'lightmanscurrency:coin_copper'
const HuntHarborStalls = {}

/**
 * @param {number} x
 * @param {number} z
 * @param {string} name
 * @param {string | function(): Internal.ItemStack[]} goods
 * @param {string | null} [hint]
 */
function HuntHarborAdd(x, z, name, goods, hint) {
    let price = 'hunt.kubejs.price.copper'
    if (typeof goods == 'string' && goods.startsWith('bag:')) price = 'hunt.kubejs.price.organ'
    HuntHarborStalls[x + ',' + z] = {
        x: x, z: z, name: name, goods: goods, cost: HuntHarborCoin,
        price: price, hint: hint || 'hunt.kubejs.hint.payment'
    }
}

HuntHarborAdd(22, 6, 'hunt.kubejs.stall.bread', () => [Item.of('minecraft:bread', 3)])
HuntHarborAdd(28, 6, 'hunt.kubejs.stall.iron_helmet', 'minecraft:iron_helmet')
HuntHarborAdd(30, 6, 'hunt.kubejs.stall.iron_chestplate', 'minecraft:iron_chestplate')
HuntHarborAdd(32, 6, 'hunt.kubejs.stall.iron_leggings', 'minecraft:iron_leggings')
HuntHarborAdd(34, 6, 'hunt.kubejs.stall.iron_boots', 'minecraft:iron_boots')
HuntHarborAdd(36, 6, 'hunt.kubejs.stall.bow_bundle', () => [Item.of('minecraft:bow'), Item.of('minecraft:arrow', 24)])
HuntHarborAdd(38, 6, 'hunt.kubejs.stall.shield', 'minecraft:shield')
HuntHarborAdd(40, 6, 'hunt.kubejs.stall.arrows', () => [Item.of('minecraft:arrow', 32)])
HuntHarborAdd(42, 6, 'hunt.kubejs.stall.iron_sword', 'minecraft:iron_sword')
// 与实装 Tetra data/tetra/recipes/hammer/stone.json 一致，不派发空模块。
HuntHarborAdd(36, 10, 'hunt.kubejs.stall.hammer', () => [Item.of('tetra:modular_double', {
    id: '78b6924d-3506-43be-a1e7-9ae990c38570',
    'double/head_left': 'double/basic_hammer_left', 'double/basic_hammer_left_material': 'basic_hammer/stone',
    'double/head_right': 'double/basic_hammer_right', 'double/basic_hammer_right_material': 'basic_hammer/stone',
    'double/handle': 'double/basic_handle', 'double/basic_handle_material': 'basic_handle/stick'
})])
HuntHarborAdd(38, 10, 'hunt.kubejs.stall.repair', 'repair', 'hunt.kubejs.hint.repair')
HuntHarborAdd(40, 10, 'hunt.kubejs.stall.materials', () => [Item.of('minecraft:cobblestone', 6), Item.of('minecraft:stick', 6),
    Item.of('minecraft:oak_planks', 6), Item.of('minecraft:string', 3), Item.of('minecraft:leather', 2)])

HuntHarborAdd(42, 10, 'hunt.kubejs.stall.iron_ingot', 'minecraft:iron_ingot')
HuntHarborAdd(184, 6, 'hunt.kubejs.stall.undead_hunt_incense', 'kubejs:undead_hunt_incense')
HuntHarborAdd(186, 6, 'hunt.kubejs.stall.brood_hunt_incense', 'kubejs:brood_hunt_incense')
HuntHarborAdd(188, 6, 'hunt.kubejs.stall.pillager_hunt_incense', 'kubejs:pillager_hunt_incense')
HuntHarborAdd(190, 6, 'hunt.kubejs.stall.wilden_hunt_incense', 'kubejs:wilden_hunt_incense')
HuntHarborAdd(192, 6, 'hunt.kubejs.stall.vindicator_hunt_incense', 'kubejs:vindicator_hunt_incense')
HuntHarborAdd(194, 6, 'hunt.kubejs.stall.nether_hunt_incense', 'kubejs:nether_hunt_incense')
HuntHarborAdd(196, 6, 'hunt.kubejs.stall.occult_hunt_incense', 'kubejs:occult_hunt_incense')
HuntHarborAdd(198, 6, 'hunt.kubejs.stall.construct_hunt_incense', 'kubejs:construct_hunt_incense')
HuntHarborAdd(184, 10, 'hunt.kubejs.stall.rank_savings_jar', 'kubejs:rank_savings_jar')
HuntHarborAdd(186, 10, 'hunt.kubejs.stall.health_savings_jar', 'kubejs:health_savings_jar')
HuntHarborAdd(188, 10, 'hunt.kubejs.stall.armor_savings_jar', 'kubejs:armor_savings_jar')
HuntHarborAdd(190, 10, 'hunt.kubejs.stall.attack_savings_jar', 'kubejs:attack_savings_jar')
HuntHarborAdd(192, 10, 'hunt.kubejs.stall.mutated_savings_jar', () => [CreateMutatedSavingsJar()])
HuntHarborAdd(194, 10, 'hunt.kubejs.stall.headhunter_necklace', 'kubejs:headhunter_necklace', 'hunt.kubejs.hint.headhunter')
HuntHarborAdd(196, 10, 'hunt.kubejs.stall.anatomist_necklace', 'kubejs:anatomist_necklace', 'hunt.kubejs.hint.anatomist')
HuntHarborAdd(198, 10, 'hunt.kubejs.stall.challenger_necklace', 'kubejs:challenger_necklace', 'hunt.kubejs.hint.challenger')
HuntHarborAdd(208, 6, 'hunt.kubejs.stall.simple_culture_medium', 'kubejs:simple_culture_medium')
HuntHarborAdd(210, 6, 'hunt.kubejs.stall.culture_medium', 'kubejs:culture_medium')
HuntHarborAdd(212, 6, 'hunt.kubejs.stall.chest_opener', 'chestcavity:chest_opener')
HuntHarborAdd(214, 6, 'hunt.kubejs.stall.bag_food', 'bag:food', 'hunt.kubejs.hint.random')
HuntHarborAdd(216, 6, 'hunt.kubejs.stall.bag_machine', 'bag:machine', 'hunt.kubejs.hint.random')
HuntHarborAdd(218, 6, 'hunt.kubejs.stall.bag_plant', 'bag:plant', 'hunt.kubejs.hint.random')
HuntHarborAdd(220, 6, 'hunt.kubejs.stall.cookies_beer', () => [Item.of('minecraft:cookie', 4), Item.of('kubejs:tasty_beer')])
HuntHarborAdd(208, 10, 'hunt.kubejs.stall.stomach', 'kubejs:stomach')
HuntHarborAdd(210, 10, 'hunt.kubejs.stall.heart', 'kubejs:heart')
HuntHarborAdd(212, 10, 'hunt.kubejs.stall.lung', 'kubejs:lung')
HuntHarborAdd(214, 10, 'hunt.kubejs.stall.intestine', 'kubejs:intestine')
HuntHarborAdd(216, 10, 'hunt.kubejs.stall.muscle', 'kubejs:muscle')
HuntHarborAdd(218, 10, 'hunt.kubejs.stall.rib', 'kubejs:rib')

/** @param {Internal.ItemStack} held */
function HuntCoinValue(held) {
    const index = CoinList.indexOf(String(held.id))
    return index < 0 ? 0 : Math.pow(10, CoinList.length - index - 1)
}

/**
 * @param {Internal.ServerPlayer} player
 * @param {Internal.ItemStack} held
 */
function PayHuntCounter(player, held) {
    const change = HuntCoinValue(held) - 1
    held.shrink(1)
    if (change > 0) ConvertMoneyIntoCoinItemList(CoinList, change).forEach(stack => $HuntField.grant(player, stack))
}

/**
 * @param {Internal.ServerPlayer} player
 * @param {Internal.ItemStack} held
 * @param {string} category
 * @returns {boolean}
 */
function HuntCulture(player, held, category) {
    if ($HuntField.collectSample(player)) return true
    let pool = HuntOrganPool(category).slice()
    let index = pool.indexOf(String(held.id))
    if (held.isEmpty() || (index < 0 && !HuntCoinValue(held))) {
        player.tell(Text.translatable('hunt.kubejs.harbor.culture'))
        return false
    }
    if (index >= 0) pool.splice(index, 1)
    if (!pool.length) {
        player.tell(Text.translatable('hunt.kubejs.harbor.unavailable'))
        return false
    }
    let organ = Item.of(pool[Math.floor(Math.random() * pool.length)])
    if (organ.isEmpty()) return false
    if (index >= 0) held.shrink(1)
    else PayHuntCounter(player, held)
    $HuntField.grant(player, organ)
    return true
}

/**
 * @param {Internal.ServerPlayer} player
 * @param {number} x
 * @param {number} y
 * @param {number} z
 * @returns {boolean}
 */
function HuntHarborBuy(player, x, y, z) {
    let stall = HuntHarborStalls[x + ',' + z]
    if (!stall || y != 64 || String(player.level.dimension) != ROGUE_HUNT_DIM || !IsLiveHunter(player)) return false
    let dx = player.x - x - 0.5, dy = player.y - y - 0.5, dz = player.z - z - 0.5
    if (dx * dx + dy * dy + dz * dz > 25) return false
    if (player.level.getBlock(x, y, z).id != HuntHarborCounter) return false
    let held = player.mainHandItem
    if (typeof stall.goods == 'string' && stall.goods.startsWith('bag:')) return HuntCulture(player, held, stall.goods.slice(4))
    if (held.isEmpty() || !HuntCoinValue(held)) {
        player.tell(Text.translatable('hunt.kubejs.harbor.quote', Text.translatable(stall.name),
            Text.translatable(stall.price), Text.translatable(stall.hint)))
        return false
    }
    if (stall.goods == 'repair') {
        let target = player.offHandItem
        if (!/^minecraft:(iron_helmet|iron_chestplate|iron_leggings|iron_boots|iron_sword|stone_sword|bow|shield)$/.test(String(target.id)) || target.getDamageValue() <= 0) {
            player.tell(Text.translatable('hunt.kubejs.harbor.repair'))
            return false
        }
        target.setDamageValue(0)
        PayHuntCounter(player, held)
        player.tell(Text.translatable('hunt.kubejs.harbor.repaired'))
        return true
    }
    let goods = stall.goods
    let items = typeof goods == 'string' ? [Item.of(goods)] : goods()
    if (items.some(item => item.isEmpty())) return false
    PayHuntCounter(player, held)
    items.forEach(item => $HuntField.grant(player, item))
    player.tell(Text.translatable('hunt.kubejs.harbor.bought', Text.translatable(stall.name)))
    return true
}

BlockEvents.rightClicked(HuntHarborCounter, event => {
    let b = event.block
    if (String(event.level.dimension) != ROGUE_HUNT_DIM || b.y != 64 || !HuntHarborStalls[b.x + ',' + b.z]) return
    if (event.hand == 'main_hand') HuntHarborBuy(event.player, b.x, b.y, b.z)
    event.cancel()
})
