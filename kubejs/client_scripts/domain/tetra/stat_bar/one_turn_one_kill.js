// priority: 500
TetraJSEvents.registerStatBar(event => {
    event.registerEffectBar('kubejs:one_turn_one_kill')
        .setMin(0)
        .setMax(1)
        .setLabelGetter('percentagelabel')
        .setStatGetter(TetraStatBarHelper.effectLevel('kubejs:one_turn_one_kill', 1, 0))
        .addIntegerTooltip(TetraStatBarHelper.effectLevel('kubejs:one_turn_one_kill', 1, 0))
})