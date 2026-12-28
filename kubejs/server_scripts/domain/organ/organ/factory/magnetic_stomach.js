// priority: 500

RegistryOrgan('kubejs:magnetic_stomach')
    .addScore('chestcavity:digestion', 1)
    .setRank(3)
    .setCanSpawn(false)

/**
 * 处理器官事件：entity_be_interacted。
 * @param {OrganEventCustomData} customData
 * @param {Internal.ItemEntityInteractedEventJS} event
 * @param {Internal.ItemStack} organItem
 * @param {number} organIndex
 * @param {string} slotType
 * @returns {void}
 */
function MagneticStomachEntityBeInteracted(customData, event, organItem, organIndex, slotType) {
    /**@type {Internal.ServerPlayer} */
    const entity = event.target
    if (!(entity instanceof $LivingEntity)) return
    const level = entity.level
    const pos = entity.blockPosition()
    const chestCavity = entity.chestCavityInstance
    const ccInv = chestCavity.inventory
    const invTypeData = chestCavity.getInventoryTypeData()
    const filter = GetBundleContents(organItem)[0]
    const drop = EntityQuery.firstItem(level, pos, 3, filter || null)
    if (!drop) return
    const slots = GetItemDirectionSlots(invTypeData, organItem, organIndex)
    if (!slots.length) return
    const index = slots[0].getId()
    const target = ccInv.getStackInSlot(index)
    const stack = drop.getItem()
    if (!CanMergeItemStacks(target, stack, ccInv.getMaxStackSize())) return
    const merging = !target.isEmpty()
    const result = merging ? stack.copy() : stack
    if (merging) result.setCount(stack.getCount() + target.getCount())
    drop.discard()
    SetChestCavityOrgan(customData, chestCavity, result, index, invTypeData.getSlotType(index), true)
    if (merging) entity.addItemCooldown(organItem, 20 * 5)
}

RegistryOrganStrategy(
    new OrganStrategyModel('kubejs:magnetic_stomach')
        .addStrategy('entity_be_interacted', MagneticStomachEntityBeInteracted)
)

ItemEvents.rightClicked('kubejs:magnetic_stomach', CycleItemDirection)
