// priority: 500
RegistryOrgan('kubejs:leech_mouthpart').setRank(6)
    .addScore('kubejs:extreme_strength', 1)
    .addScore('chestcavity:digestion', 1)

/**
* @param {OrganEventCustomData} customData
* @param {Internal.LivingHurtEvent} event 
* @param {Internal.ItemStack} organItem
* @param {number} organIndex
* @param {string} slotType
*/
function LeechMouthpartEntityDoDamage(customData, event, organItem, organIndex, slotType) {
    const source = /** @type {Internal.LivingEntity} */ (/** @type {unknown} */ (event.source.actual))
    if (source.isPlayer()) {
        const player = /** @type {Player} */ (/** @type {unknown} */ (source))
        if (RandomWithPlayerLuck(player) <= 0.8) return
        const foodData = player.getFoodData()
        foodData.setSaturation(Math.min(foodData.getSaturationLevel() + 1, 20))
    } else if (source.getHealth() < source.getMaxHealth()) {
        source.heal(1)
    }
}

RegistryOrganStrategy(
    new OrganStrategyModel('kubejs:leech_mouthpart')
        .addOnlyStrategy('entity_do_damage', LeechMouthpartEntityDoDamage)
)