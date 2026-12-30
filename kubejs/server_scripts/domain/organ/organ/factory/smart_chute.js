// priority: 500

RegistryOrgan('kubejs:smart_chute')
    .setRank(3)
    .setCanSpawn(false)
/**
 * 处理器官事件：chest_cavity_update。
 * @param {OrganChestCavityUpdateStrategyCustomData} customData
 * @param {Internal.EvaluateChestCavityJS} event
 * @param {Internal.ItemStack} organItem
 * @param {number} organIndex
 * @param {string} slotType
 * @returns {void}
 */
function SmartChuteChestCavityUpdate(customData, event, organItem, organIndex, slotType) {
    const player = event.entity
    const level = player.level
    const chestCavity = player.chestCavityInstance
    const inventory = chestCavity.inventory
    const invTypeData = chestCavity.getInventoryTypeData()
    let aboveSlot = invTypeData.getOffsetSlot(organIndex, 0, -1)
    if (!aboveSlot) return
    let aboveSlotIndex = aboveSlot.getId()
    let aboveItem = inventory.getStackInSlot(aboveSlotIndex)
    if (aboveItem.isEmpty()) return
    let filterItem = PeekBundleItem(organItem)
    if (filterItem && filterItem.getId() != aboveItem.getId()) return
    const dropItem = aboveItem.copy()
    aboveItem.shrink(dropItem.getCount())
    SpawnLootAtLocation(level, player.blockPosition(), [dropItem])
}
RegistryOrganStrategy(
    new OrganStrategyModel('kubejs:smart_chute')
        .addStrategy('chest_cavity_update', SmartChuteChestCavityUpdate)
)
