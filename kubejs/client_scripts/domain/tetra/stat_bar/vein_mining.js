// priority: 500
const VeinMiningEffect = 'kubejs:vein_mining'

MAAEvents.canUltimine(event => {
    const stack = event.mainHandItem
    const item = stack.getItem()
    if (TetraJSUtils.isModularItem(item) && item.getEffectLevel(stack, VeinMiningEffect) > 0) event.success()
})

TetraJSEvents.registerStatBar(event => {
    event.registerEffectBar(VeinMiningEffect)
        .setMin(0)
        .setMax(1)
        .setLabelGetter('integerlabel')
        .setStatGetter(TetraStatBarHelper.effectLevel(VeinMiningEffect, 1, 0))
        .addIntegerTooltip(TetraStatBarHelper.effectLevel(VeinMiningEffect, 1, 0))

    event.registerAttributeBar('ftbultimine:max_blocks_modifier')
        .setMin(0)
        .setMax(300)
        .setLabelGetter('integerlabel')
        .setAttributeGetterType('addition')
        .addIntegerTooltip(TetraStatBarHelper.attributeAddition('ftbultimine:max_blocks_modifier'))
})
