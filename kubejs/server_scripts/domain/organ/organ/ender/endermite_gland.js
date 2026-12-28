// priority: 500
RegistryOrgan('kubejs:endermite_gland').setRank(3)
    .addScore('chestcavity:endurance', 1)
    .addScore('chestcavity:filtration', 1)
    .setCanSpawn(true)
/**
 * @param {OrganEventCustomData} customData
 * @param {Internal.OpenedEntityTickJS} event 
 * @param {Internal.ItemStack} organItem
 * @param {number} organIndex
 * @param {string} slotType
 */
function EndermiteGlandEntityTick(customData, event, organItem, organIndex, slotType) {
    const entity = event.entity
    const level = event.level
    EntityQuery.monsters(level, entity, 16).forEach(mob => {
        if (!(mob instanceof $PathfinderMob)) return
        const target = mob.getTarget()
        if (!target || !target.equals(entity)) mob.setTarget(entity)
    })
}

RegistryOrganStrategy(
    new OrganStrategyModel('kubejs:endermite_gland')
    .addOnlyStrategy('entity_tick', EndermiteGlandEntityTick)
)