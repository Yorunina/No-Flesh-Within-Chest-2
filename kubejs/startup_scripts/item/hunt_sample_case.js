StartupEvents.registry('item', event => {
    event.create('kubejs:hunt_sample_case')
        .texture('kubejs:item/hunt_sample_case')
        .maxStackSize(1)
        .tooltip(Text.translatable('hunt_theatre.case.tip').gray())
})
