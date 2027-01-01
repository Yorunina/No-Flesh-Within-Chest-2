// priority: 600
/** @type {Record<string, {hand: Internal.InteractionHand, bag: Internal.ItemStack, tag: Internal.CompoundTag, roll: string, choices: Internal.ItemStack[][], m: number}>} */
const ItemDraftSessions = {}

/**
 * @param {Internal.ServerPlayer} player
 * @param {Internal.InteractionHand} hand
 * @param {Internal.ItemStack} bag
 * @param {Internal.ItemStack[][]} choices
 * @param {number} m
 * @param {string} channel
 * @param {Internal.CompoundTag} data
 */
function OfferItemDraft(player, hand, bag, choices, m, channel, data) {
    const tag = bag.getNbt()
    const key = String(player.uuid)
    const pending = ItemDraftSessions[key]
    const same = pending && pending.hand == hand && bag.equals(pending.bag) && pending.tag.equals(tag)
    const roll = same ? pending.roll : String($UUID.randomUUID())
    data.putString('roll', roll)
    if (!same) ItemDraftSessions[key] = { hand: hand, bag: bag, tag: tag.copy(), roll: roll, choices: choices, m: m }
    player.sendData(channel, data)
}

PlayerEvents.loggedOut(event => {
    delete ItemDraftSessions[String(event.player.uuid)]
})

NetworkEvents.dataReceived('item_draft_pick', event => {
    const player = event.player
    if (!player || !player.isAlive() || player.isSpectator()) return
    const key = String(player.uuid)
    const draft = ItemDraftSessions[key]
    const data = event.data
    if (!draft || draft.roll != data.getString('roll')) return
    const bag = player.getItemInHand(draft.hand)
    // Rhino 的 === 会按物品和 NBT 比较；单参数 equals 才校验原堆栈对象。
    if (!bag.equals(draft.bag) || bag.count != 1 || !draft.tag.equals(bag.getNbt())) return
    if (!data.contains('index', 3) || (draft.m == 2 ? !data.contains('second', 3) : data.contains('second'))) return
    const first = data.getInt('index')
    const second = data.getInt('second')
    if (first < 0 || first >= draft.choices.length) return
    if (draft.m == 2 && (second < 0 || second >= draft.choices.length || first == second)) return
    delete ItemDraftSessions[key]
    const rewards = draft.m == 2 ? draft.choices[first].concat(draft.choices[second]) : draft.choices[first]
    player.setItemInHand(draft.hand, rewards[0])
    rewards.slice(1).forEach(item => player.give(item))
    player.playSound('item.bundle.drop_contents')
})
