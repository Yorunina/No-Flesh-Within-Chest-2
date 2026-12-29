// priority: 500
const OrganBagRankMap = {
    'kubejs:common_organ_bag': 0,
    'kubejs:fine_organ_bag': 1,
    'kubejs:rare_organ_bag': 2,
    'kubejs:epic_organ_bag': 3,
    'kubejs:legendary_organ_bag': 4,
}

ItemEvents.rightClicked(event => {
    if (IsOrganDraftBag(event.item)) {
        if (event.hand == 'main_hand') OpenOrganDraft(event.player, event.item)
        event.cancel()
        return
    }
    let rank = OrganBagRankMap[event.item.id]
    let category = global.OrganBagCategories.find(category => event.item.id == 'kubejs:' + category + '_organ_bag')
    if (rank == undefined && category == undefined) return

    let tideBag = category != undefined && event.item.hasNBT() && event.item.getNbt().getBoolean('HuntTideBag')
    let pool = tideBag ? HuntOrganPool(category) : []
    if (!tideBag) {
        OrganList.forEach(organ => {
            if (category != undefined) {
                if (organ.rank >= 0 && organ.rank < 6 && Item.of(organ.itemId).hasTag('kubejs:' + category)) pool.push(organ.itemId)
            } else if (organ.rank == rank) {
                pool.push(organ.itemId)
            }
        })
    }
    let organId = RandomGet(pool)
    if (!organId) return

    GivePlayerItemList(event.player, [Item.of(organId)])
    event.item.shrink(1)
    event.player.playSound('item.bundle.drop_contents')
    event.cancel()
})

function IsOrganDraftBag(stack) {
    return stack.id == 'kubejs:common_organ_bag' && stack.hasNBT() && stack.getNbt().getBoolean('OrganDraft')
}

function IsOrganDraftCandidate(organ) {
    return !organ.pseudoOrgan && organ.rank >= 0 && organ.rank <= 4
}

function OpenOrganDraft(player, bag) {
    if (bag.count != 1) {
        player.tell(Text.translatable('organ_draft.split'))
        return
    }
    let draft = bag.getOrCreateTagElement('OrganDraftRoll')
    if (!String(draft.getString('roll'))) {
        let pool = OrganList.filter(IsOrganDraftCandidate)
        if (pool.length < 3) return
        for (let i = 0; i < 3; i++) {
            let organ = RandomGet(pool)
            draft.putString('id' + i, String(organ.itemId))
            draft.putInt('rank' + i, organ.rank)
            pool = pool.filter(other => other.itemId != organ.itemId)
        }
        draft.putString('roll', String($UUID.randomUUID()))
    }
    player.sendData('organ_draft_open', draft.copy())
}

NetworkEvents.dataReceived('organ_draft_pick', event => {
    const player = event.player
    if (!player || !player.isAlive() || player.isSpectator()) return
    const bag = player.getMainHandItem()
    if (!IsOrganDraftBag(bag) || bag.count != 1) return
    const draft = bag.getNbt().getCompound('OrganDraftRoll')
    const roll = String(draft.getString('roll'))
    if (!roll || roll != event.data.getString('roll') || !event.data.contains('index', 3)) return
    const index = event.data.getInt('index')
    if (index < 0 || index >= 3) return
    const id = String(draft.getString('id' + index))
    if (!OrganList.some(organ => organ.itemId == id && IsOrganDraftCandidate(organ))) return
    player.setItemSlot('mainhand', Item.of(id))
    player.playSound('item.bundle.drop_contents')
})
