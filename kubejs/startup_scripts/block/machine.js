// priority: 500
StartupEvents.registry('block', event => {

    event.create('kubejs:flesh_casing', 'basic')
        .requiresTool(true)
        .tagBlock('minecraft:mineable/pickaxe')
        .tagBlock('minecraft:mineable/axe')
        .tagBlock('minecraft:needs_wooden_tool')
        .tag('create:wrench_pickup')
})

StartupEvents.init(() => {
    const priority = Java.loadClass('net.minecraftforge.eventbus.api.EventPriority')
    const click = Java.loadClass('net.minecraftforge.event.entity.player.PlayerInteractEvent$RightClickBlock')
    const fakePlayer = Java.loadClass('net.minecraftforge.common.util.FakePlayer')
    const conversions = new (Java.loadClass('java.util.WeakHashMap'))()
    const bus = Java.loadClass('net.minecraftforge.common.MinecraftForge').EVENT_BUS
    bus.addListener(priority.HIGH, false, click, event => {
        if (event.level.clientSide || event.entity instanceof fakePlayer) return
        const item = event.itemStack.id
        if (item != 'kubejs:factory_ingot' && item != 'create_biotech:large_cardboard_box') return
        const block = event.level.getBlock(event.pos).id
        if (block == 'createutilities:void_motor' && item == 'kubejs:factory_ingot') {
            conversions.put(event, 'mbd2:stress_extract')
        } else if (block == 'minecraft:crafting_table' && item == 'create_biotech:large_cardboard_box') {
            conversions.put(event, 'mbd2:organ_processing_table')
        }
    })
    bus.addListener(priority.LOWEST, true, click, event => {
        if (event.level.clientSide) return
        const result = conversions.remove(event)
        if (!result) return
        const block = event.level.getBlock(event.pos)
        if (block.id == result) block.entity.getMetaMachine().setOwner(event.entity.uuid)
    })
})
