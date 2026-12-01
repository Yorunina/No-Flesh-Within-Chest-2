// priority: 500
StartupEvents.registry('item', event => {
    event.create('kubejs:biomimetic_core').maxStackSize(16).texture('kubejs:item/materials/biomimetic_core')

    event.create('kubejs:biomimetic_ganglion').maxStackSize(16).texture('kubejs:item/materials/biomimetic_ganglion')

    event.create('kubejs:biomimetic_amplifier').maxStackSize(16).texture('kubejs:item/materials/biomimetic_amplifier')

    event.create('kubejs:tetra_organ', 'TetraJS:BaseModularItem')
        .tjs$addMajorSlot('tetra/shell', -15, 0, true)
        .tjs$addMajorSlot('tetra/core', 15, -20, true)
        .tjs$addMajorSlot('tetra/ganglion', 15, 0, true)
        .tjs$addMajorSlot('tetra/amplifier', 15, 20, false)
        .tag('kubejs:tetra_organ')
})
