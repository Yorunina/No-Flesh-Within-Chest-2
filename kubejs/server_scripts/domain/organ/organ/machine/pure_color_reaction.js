// priority: 500
RegistryOrgan('kubejs:pure_color_reaction').setRank(4)
    .addScore('chestcavity:detoxification', 1.0)
    .addScore('chestcavity:filtration', -1.0)

const PureColorReactionTempAttackUpUUID = UUID.fromString('A83844BB-9390-4766-8152-C1E33315066D')
const PureColorReactionTempAttackUpIdentifier = 'PureColorReactionAttackUp'
const PureColorReactionTempHealthUpUUID = UUID.fromString('5E0EE00B-906C-4D24-9AB2-5F9E69713372')
const PureColorReactionTempHealthUpIdentifier = 'PureColorReactionHealthUp'
const PureColorReactionTempArmorUpUUID = UUID.fromString('83C520C7-1615-4F84-B594-8168194B465E')
const PureColorReactionTempArmorUpIdentifier = 'PureColorReactionArmorUp'

/**
* 
* @param {OrganEventCustomData} customData
* @param {Internal.OpenedEntityTickJS} event 
* @param {Internal.ItemStack} organItem
* @param {number} organIndex
* @param {string} slotType
*/
function PureColorReactionEntityTick(customData, event, organItem, organIndex, slotType) {
    if (slotType != TransdimensionalMechanized) return
    const entity = event.entity
    const server = event.server
    if (entity.age % 1200 != 0) return
    const chestCavity = event.chestCavity
    const ccInv = chestCavity.inventory
    const invTypeData = chestCavity.getInventoryTypeData()

    let targetRelativePos = invTypeData.getOffsetSlot(organIndex, 0, -TransdimensionalMechanizedRelativeYSlot)
    if (!targetRelativePos) return
    let compressBlockItem = ccInv.getStackInSlot(targetRelativePos.getId())
    if (!compressBlockItem) return

    let roomOpt = CompactMachineUtil.getRoomFromItem(compressBlockItem)
    if (!roomOpt || roomOpt.isEmpty()) return
    const room = roomOpt.get()
    CompactMachineUtil.insertItem(server, room, 'up', Item.of('kubejs:rainbow_compound', 64), false)

    let r = 0, g = 0, b = 0
    if (!CompactMachineUtil.extractMatchingItems(server, room, 'down',
        stack => stack.hasTag('forge:dyes') && DyeRGBRatioConfig[stack.getId()] != null,
        stack => {
            let ratio = DyeRGBRatioConfig[stack.getId()]
            let count = stack.getCount()
            r += ratio.r * count
            g += ratio.g * count
            b += ratio.b * count
        })) return

    let attackAttr = entity.getAttribute('minecraft:generic.attack_damage')
    if (attackAttr) MAAUtils.updateAttributeModifier(attackAttr, PureColorReactionTempAttackUpUUID, PureColorReactionTempAttackUpIdentifier, r * 0.01, 'multiply_base')

    let armorAttr = entity.getAttribute('minecraft:generic.armor')
    if (armorAttr) MAAUtils.updateAttributeModifier(armorAttr, PureColorReactionTempArmorUpUUID, PureColorReactionTempArmorUpIdentifier, b * 0.01, 'multiply_base')

    let healthAttr = entity.getAttribute('minecraft:generic.max_health')
    if (healthAttr) MAAUtils.updateAttributeModifier(healthAttr, PureColorReactionTempHealthUpUUID, PureColorReactionTempHealthUpIdentifier, g * 0.01, 'multiply_base')
}

/**
* @param {OrganChestCavityUpdateStrategyCustomData} customData
* @param {Internal.EvaluateChestCavityJS} event 
* @param {Internal.ItemStack} organItem
* @param {number} organIndex
* @param {string} slotType
*/
function PureColorReactionTakeOff(customData, event, organItem, organIndex, slotType) {
    const entity = event.entity
    let attackAttr = entity.getAttribute('minecraft:generic.attack_damage')
    if (attackAttr) attackAttr.removePermanentModifier(PureColorReactionTempAttackUpUUID)
    let armorAttr = entity.getAttribute('minecraft:generic.armor')
    if (armorAttr) armorAttr.removePermanentModifier(PureColorReactionTempArmorUpUUID)
    let healthAttr = entity.getAttribute('minecraft:generic.max_health')
    if (healthAttr) healthAttr.removePermanentModifier(PureColorReactionTempHealthUpUUID)
}

RegistryOrganStrategy(
    new OrganStrategyModel('kubejs:pure_color_reaction')
        .addOnlyStrategy('entity_tick', PureColorReactionEntityTick)
        .addOnlyStrategy('organ_take_off', PureColorReactionTakeOff)
)