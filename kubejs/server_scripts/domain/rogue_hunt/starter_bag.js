function OpenHuntStarterBag(event) {
    const player = event.player
    const supplies = [
        Item.of('kubejs:undead_hunt_incense'),
        Item.of('kubejs:rank_savings_jar'),
        Item.of('chestcavity:chest_opener'),
        Item.of('kubejs:basic_necklace', { HuntTide: { total: 240 } })
    ]
    const inventory = player.getInventory()
    let free = 0
    for (let i = 0; i < 36 && free < supplies.length; i++) {
        if (inventory.getItem(i).isEmpty()) free++
    }
    if (free < supplies.length) {
        player.tell(Text.translatable('hunt.kubejs.starter_bag.space', String(supplies.length)))
        event.cancel()
        return
    }
    player.setItemInHand(event.hand, Item.of('minecraft:stone_sword'))
    GivePlayerItemList(player, supplies)
    player.playSound('item.bundle.drop_contents')
    event.cancel()
}

ItemEvents.rightClicked('kubejs:hunt_starter_bag', OpenHuntStarterBag)
