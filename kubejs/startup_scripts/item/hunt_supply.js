StartupEvents.registry('item', event => {
    for (let kind of ['salvage', 'supply']) {
        let id = 'hunt_' + kind + '_pack'
        let tip = Text.translatable('hunt_supply.' + kind + '.tip').gray()
        event.create('kubejs:' + id)
            .texture('kubejs:item/hunt_supply/' + id)
            .maxStackSize(1)
            .tooltip(/** @type {typeof tip & net.minecraft.network.chat.Component} */ (tip))
    }
})
