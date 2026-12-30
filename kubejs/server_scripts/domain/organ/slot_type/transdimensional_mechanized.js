// priority: 500
const TransdimensionalMechanized = 'transdimensional_mechanized'
const TransdimensionalMechanizedRelativeYSlot = 2

/** @param {Internal.ChestCavityInstance} chestCavity @param {number} organIndex */
function GetTransdimensionalRoom(chestCavity, organIndex) {
    const slot = chestCavity.getInventoryTypeData().getOffsetSlot(organIndex, 0, -TransdimensionalMechanizedRelativeYSlot)
    if (!slot) return null
    const machine = chestCavity.inventory.getStackInSlot(slot.getId())
    const room = CompactMachineUtil.getRoomFromItem(machine)
    return room.isPresent() ? room.get() : null
}

/**
 * @param {Internal.LivingEntity} entity
 * @param {Internal.Attribute_} attribute
 * @param {Internal.UUID} uuid
 * @param {string} name
 * @param {number} amount
 * @param {Internal.AttributeModifier$Operation_} operation
 */
function SetMachineBonus(entity, attribute, uuid, name, amount, operation) {
    const instance = entity.getAttribute(attribute)
    if (!instance) return
    if (amount == 0) instance.removePermanentModifier(uuid)
    else MAAUtils.updateAttributeModifier(instance, uuid, name, amount, operation)
}