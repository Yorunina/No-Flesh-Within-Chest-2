// priority: 500
/**
 * @param {ChampionEventCustomData} customData
 * @param {Internal.LivingEvent$LivingTickEvent} event
 * @param {string} championKey
 * @param {number} championLevel
 */
function ChampionRepelEntityTick(customData, event, championKey, championLevel) {
    const entity = event.entity
    const level = entity.level
    const interval = 400 / championLevel
    if (entity.age % interval != 0) return

    const entityPos = entity.position()
    const strength = 1.5
    const players = EntityQuery.players(level, entityPos, 16)
    players.forEach(player => {
        const motion = MAAPos.normalize(player.position().subtract(entityPos)).scale(strength)
        player.setDeltaMovement(motion.add(0, 0.4, 0))
    })
}

RegistryChampionStrategy(
    new ChampionStrategyModel('repel')
        .addStrategy('entity_tick', ChampionRepelEntityTick)
)
