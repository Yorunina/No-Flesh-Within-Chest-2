// priority: 500
StartupEvents.registry('item', event => {
    // TODO: Amplifier effect remains a placeholder pending final design.
    event.create('kubejs:tetra_organ', 'TetraJS:BaseModularItem')
        .tjs$addMajorSlot('tetra/shell', -15, 0, true)
        .tjs$addMajorSlot('tetra/core', 15, -20, false)
        .tjs$addMajorSlot('tetra/amplifier', 15, 0, false)
        .tag('kubejs:tetra_organ')
})
