// priority: 500
TetraJSEvents.registerStatBar(event => {
    event.registerEffectBar('kubejs:only_one_turn')
        .setMin(0)
        .setMax(1)
        .setLabelGetter('percentagelabel')
        .setStatGetter(TetraStatBarHelper.effectLevel('kubejs:only_one_turn', 1, 0))
        .addIntegerTooltip(TetraStatBarHelper.effectLevel('kubejs:only_one_turn', 1, 0))
})