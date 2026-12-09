// priority: 500
/**
 * @param {Object} customData
 * @param {Internal.CanUltimineEventJS} event
 * @param {{level: number}} effectSource
 */
function VeinMiningCanUltimine(customData, event, effectSource) {
    const player = event.player
    if (!player || effectSource.level <= 0) return
    event.success()
}

RegistryTetraEffectStrategy(
    new TetraEffectStrategyModel('kubejs:vein_mining')
        .addOnlyStrategy('can_ultimine', VeinMiningCanUltimine, ['mainhand'])
)
