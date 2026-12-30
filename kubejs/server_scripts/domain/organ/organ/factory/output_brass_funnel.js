// priority: 500

RegistryOrgan('kubejs:output_brass_funnel')
    .setRank(3)
    .setCanSpawn(false)

/**
 * 处理器官事件：entity_be_hurt。
 * @param {OrganEventCustomData} customData
 * @param {Internal.LivingDamageEvent} event
 * @param {Internal.ItemStack} organItem
 * @param {number} organIndex
 * @param {string} slotType
 * @returns {void}
 */
function OutputBrassFunnelEntityBeHurt(customData, event, organItem, organIndex, slotType) {
    const player = event.entity
    const chestCavity = player.chestCavityInstance
    const inventory = chestCavity.inventory
    const invTypeData = chestCavity.getInventoryTypeData()
    let rightSlot = invTypeData.getOffsetSlot(organIndex, -1, 0)
    if (!rightSlot) return
    let rightSlotIndex = rightSlot.getId()
    let rightItem = inventory.getStackInSlot(rightSlotIndex)
    if (rightItem.isEmpty()) return
    let firstItem = PeekBundleItem(rightItem)
    if (firstItem == null) return
    let filterItem = PeekBundleItem(organItem)
    if (filterItem != null) {
        if (filterItem.getId() != firstItem.getId()) return
        let fluidHandler = GetItemFluidHandler(filterItem)
        if (fluidHandler != null) {
            let firstFluidHandler = GetItemFluidHandler(firstItem)
            if (fluidHandler.getFluid().getFluid() != firstFluidHandler.getFluid().getFluid()) return
            if (fluidHandler.getFluid().getAmount() != firstFluidHandler.getFluid().getAmount()) return
        }
    }
    let belowSlot = invTypeData.getOffsetSlot(organIndex, 0, 1)
    if (!belowSlot) return

    let belowSlotIndex = belowSlot.getId()
    let belowItem = inventory.getStackInSlot(belowSlotIndex)

    if (!inventory.canMergeAt(belowSlotIndex, firstItem)) return
    RemoveBundleItem(rightItem, 0, firstItem.getCount())
    const output = belowItem.isEmpty() ? firstItem : belowItem.copyWithCount(belowItem.getCount() + firstItem.getCount())
    SetChestCavityOrgan(customData, chestCavity, output, belowSlotIndex, belowSlot.getType(), true)
}

RegistryOrganStrategy(
    new OrganStrategyModel('kubejs:output_brass_funnel')
        .addOnlyStrategy('entity_be_hurt', OutputBrassFunnelEntityBeHurt)
)
