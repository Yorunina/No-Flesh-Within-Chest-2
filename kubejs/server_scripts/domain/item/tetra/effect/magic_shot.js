// priority: 500

/**
 * @param {Object} customData
 * @param {Internal.CreateArrowEventJS} event
 * @param {{level: number, efficiency: number}} effectSource
 */
function MagicShotCreateArrow(customData, event, effectSource) {
    let player = event.player
    if (!player || !event.item.equals(player.mainHandItem)) return
    let effectLevel = effectSource.level
    if (effectLevel <= 0) return
    if (!player.isCrouching() && effectSource.efficiency < 1) return

    let arrow = EntityJSUtils.createArrowFrom(event.getProjectile(), 'kubejs:magic_arrow')
    arrow.persistentData.putInt('kubejs_magic_shot_level', effectLevel)
    event.setProjectile(arrow)
}

RegistryTetraEffectStrategy(
    new TetraEffectStrategyModel('kubejs:magic_shot')
        .addOnlyStrategy('create_arrow', MagicShotCreateArrow, ['mainhand'])
)
