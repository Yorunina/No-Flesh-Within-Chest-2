// priority: 500

/**
 * @param {OrganChestCavityUpdateStrategyCustomData} customData
 * @param {Internal.EvaluateChestCavityJS} event
 * @param {string} comboId
 * @param {Object<string, number>} counts
 */
function MachineRevolutionChestCavityUpdate(customData, event, comboId, counts) {
    if (HasTagCounts(counts, { 'kubejs:machine': 6, 'kubejs:revolution': 3 })) {
        let chestCavity = event.chestCavity
        let defense = chestCavity.getOrganScore('chestcavity:defense')
        chestCavity.setOrganScore('kubejs:crit_chance', chestCavity.getOrganScore('kubejs:crit_chance') + defense)
    }
}

RegistryComboTagStrategy(
    new ComboTagStrategyModel('kubejs:machine_revolution', ['kubejs:machine', 'kubejs:revolution'])
        .addStrategy('chest_cavity_update', MachineRevolutionChestCavityUpdate)
)
