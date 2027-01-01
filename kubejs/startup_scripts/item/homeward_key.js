StartupEvents.registry('item', event => {
    const tip = /** @type {unknown} */ (Text.translatable('hunt.kubejs.tip.homeward_key'))
    event.create('kubejs:homeward_key')
        .texture('kubejs:item/tools/homeward_key')
        .maxStackSize(1)
        .tooltip(/** @type {net.minecraft.network.chat.Component} */ (tip))
})
