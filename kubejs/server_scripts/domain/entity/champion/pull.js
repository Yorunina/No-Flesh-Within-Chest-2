// priority: 500
/**
 * @param {ChampionEventCustomData} customData
 * @param {Internal.LivingEvent$LivingTickEvent} event
 * @param {string} championKey
 * @param {number} championLevel
 */
function ChampionPullEntityTick(customData, event, championKey, championLevel) {
    const entity = event.entity
    const level = entity.level
    const interval = 400 / championLevel
    if (entity.age % interval != 0) return

    const entityPos = entity.position()
    const strength = 1.5
    const players = EntityQuery.players(level, entityPos, 16)
    players.forEach(player => {
        const motion = MAAPos.normalize(entityPos.subtract(player.position())).scale(strength)
        player.setDeltaMovement(motion)
    })
}

RegistryChampionStrategy(
    new ChampionStrategyModel('pull')
        .addStrategy('entity_tick', ChampionPullEntityTick)
)
