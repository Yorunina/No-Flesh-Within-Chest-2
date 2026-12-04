// priority: 500
OriginsEvents.originChanged(event => {
    if (event.getLayer() != 'origins:origin') return
    if (event.getOrigin() != 'kubejs:buried') return
    const chestCavity = event.getPlayer().chestCavityInstance
    chestCavity.setInventoryType('kubejs:dead_undead')
    chestCavity.opened = true
    ;[0, 4, 6, 10, 12, 14].forEach(slot => chestCavity.inventory.setItem(slot, Item.of('kubejs:rotten_rib')))
    chestCavity.inventory.setItem(2, Item.of('kubejs:rotten_spine'))
    chestCavity.inventory.setItem(8, Item.of('kubejs:soul_cage'))
})
