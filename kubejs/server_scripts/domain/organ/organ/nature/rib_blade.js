// priority: 500
RegistryOrgan('kubejs:rib_blade').setRank(2)
    .addScore('chestcavity:defense', 0.5)

/**
 * @param {OrganEventCustomData} customData
 * @param {Internal.LootContextJS} event 
 * @param {Internal.ItemStack} organItem
 * @param {number} organIndex
 * @param {string} slotType
 */
function RibBladeEntityLoot(customData, event, organItem, organIndex, slotType) {
    const killer = event.killerEntity
    if (!killer || !killer.isPlayer()) return
    if (RandomWithPlayerLuck(killer) <= 0.5) return
    AddDespoilLoot(event, 1)
}

RegistryOrganStrategy(
    new OrganStrategyModel('kubejs:rib_blade')
        .addOnlyStrategy('entity_loot', RibBladeEntityLoot)
)