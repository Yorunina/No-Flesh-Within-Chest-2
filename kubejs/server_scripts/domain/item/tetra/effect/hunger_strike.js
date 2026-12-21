// priority: 500

/**
 * @param {Object} customData
 * @param {Internal.LivingHurtEvent} event
 * @param {TetraEffectSource} effectSource
 */
function HungerStrikeEntityDoDamage(customData, event, effectSource) {
    if (event.amount <= 0 || effectSource.efficiency <= 0) return
    const player = event.source.player
    if (!player || !TetraAttackFullCharge(player)) return

    const damage = player.getMaxHealth() * effectSource.efficiency * 0.1
    if (player.getFoodLevel() == 0) {
        player.invulnerableTime = 0
        player.attack(player.damageSources().starve(), damage)
        return
    }

    if (effectSource.level > 0) player.addExhaustion(effectSource.level)
    event.amount += damage
}

RegistryTetraEffectStrategy(
    new TetraEffectStrategyModel('kubejs:hunger_strike')
        .addOnlyStrategy('entity_do_damage', HungerStrikeEntityDoDamage, ['mainhand'], -10)
)