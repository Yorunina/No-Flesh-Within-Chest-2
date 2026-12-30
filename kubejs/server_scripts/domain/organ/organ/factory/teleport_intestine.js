// priority: 500

RegistryOrgan('kubejs:teleport_intestine')
    .addScore('chestcavity:nutrition', 1)
    .setRank(3)
    .setCanSpawn(false)

/**
 * 处理器官事件：item_right_clicked。
 * @param {OrganEventCustomData} customData
 * @param {Internal.ItemClickedEventJS} event
 * @param {Internal.ItemStack} organItem
 * @param {number} organIndex
 * @param {string} slotType
 * @returns {void}
 */
function TeleportIntestineItemRightClicked(customData, event, organItem, organIndex, slotType) {
    const item = event.item
    if (item.isEmpty() || item.getMod() == 'chestcavity' || item.is('kubejs:blood_extractor')) return
    const entity = event.entity
    if (OrganItemCoolDown(entity, organItem)) return
    const chestCavity = entity.chestCavityInstance
    const ccInv = chestCavity.inventory
    const invTypeData = chestCavity.getInventoryTypeData()
    let filterItem = PeekBundleItem(organItem)
    if (filterItem != null) {
        if (filterItem.getId() != item.getId()) return
    }
    let targetSlot = GetItemDirectionSlot(invTypeData, organItem, organIndex)
    if (!targetSlot) return
    let targetSlotIndex = targetSlot.getId()
    let targetItem = ccInv.getStackInSlot(targetSlotIndex)
    if (targetItem.isEmpty()) {
        let newItem = item.copy()
        item.shrink(item.getCount())
        SetChestCavityOrgan(customData, chestCavity, newItem, targetSlotIndex, targetSlot.getType(), true)
        entity.addItemCooldown(organItem, 20 * 5)
    }
}

RegistryOrganStrategy(
    new OrganStrategyModel('kubejs:teleport_intestine')
        .addOnlyStrategy('item_right_clicked', TeleportIntestineItemRightClicked)
)

ItemEvents.rightClicked('kubejs:teleport_intestine', CycleItemDirection)
