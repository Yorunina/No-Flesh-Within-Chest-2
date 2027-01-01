// priority: 500

/**
 * @param {OrganChestCavityUpdateStrategyCustomData} customData
 * @param {Internal.EvaluateChestCavityJS} event
 * @param {string} comboId
 * @param {Object<string, number>} counts
 */
function InfectedRoseChestCavityUpdate(customData, event, comboId, counts) {
    if (HasTagCounts(counts, { 'kubejs:infected': 6, 'kubejs:rose': 3 })) {
        customData.addMaxHealthToAttack = true
    }
}

RegistryComboTagStrategy(
    new ComboTagStrategyModel('kubejs:infected_rose', ['kubejs:infected', 'kubejs:rose'])
        .addStrategy('chest_cavity_update', InfectedRoseChestCavityUpdate)
)
