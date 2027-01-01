// priority: 500
/** @type {Record<string, string>} */
const OrganBagKinds = {}
global.OrganBags.ranks.concat(global.OrganBagCategories).forEach(kind => {
    OrganBagKinds['kubejs:' + kind + '_organ_bag'] = kind
})

ItemEvents.rightClicked(event => {
    const bag = event.item
    const kind = OrganBagKinds[bag.id]
    if (!kind) return
    const test = kind == 'common' && bag.hasNBT() && bag.getNbt().getBoolean('OrganDraft')
    if (test && bag.count != 1) event.player.tell(Text.translatable('organ_draft.split'))
    else if (!test || event.hand == 'main_hand') {
        let pool = test ? global.OrganBags.ranks.reduce((all, rank) => all.concat(OrganBagPool(rank)), []) : OrganBagPool(kind)
        if (pool.length) OpenOrganDraft(event.player, event.hand, bag, pool, test)
    }
    event.cancel()
})

/**
 * @param {Internal.ServerPlayer} player
 * @param {Internal.InteractionHand} hand
 * @param {Internal.ItemStack} bag
 * @param {Special.Item[]} pool
 * @param {boolean} test
 */
function OpenOrganDraft(player, hand, bag, pool, test) {
    if (test && pool.length < 3) return
    // 先拆出未开的余袋，避免分堆时复制同一份候选。
    if (bag.count > 1) {
        let inventory = player.getInventory()
        let slot = inventory.getFreeSlot()
        if (slot < 0) return player.tell(Text.translatable('rc_organ_draft.space'))
        inventory.setItem(slot, bag.split(bag.count - 1))
    }
    if (pool.length == 1) {
        player.setItemInHand(hand, Item.of(pool[0]))
        player.playSound('item.bundle.drop_contents')
        return
    }
    const draft = bag.getOrCreateTagElement('OrganDraftRoll')
    const tag = bag.getNbt()
    const spec = test ? { n: 3, m: 1 } : global.OrganBags.read(tag, pool.length)
    const n = spec.n
    const m = spec.m
    /** @type {Special.Item[]} */
    let ids = []
    for (let i = 0; i < n; i++) {
        let id = /** @type {Special.Item} */ (String(draft.getString('id' + i)))
        if (pool.indexOf(id) >= 0 && ids.indexOf(id) < 0) ids.push(id)
    }
    if (ids.length < n || draft.getInt('n') != n) {
        let choices = Shuffle(pool.filter(id => ids.indexOf(id) < 0))
        ids = ids.concat(choices.slice(0, n - ids.length))
        ids.forEach((id, i) => {
            draft.putString('id' + i, id)
            draft.putInt('rank' + i, OrganList.find(organ => organ.itemId == id).rank)
        })
    }
    draft.putInt('n', n)
    draft.putInt('m', m)
    OfferItemDraft(player, hand, bag, ids.map(id => [Item.of(id)]), m, 'organ_draft_open', draft.copy())
}
