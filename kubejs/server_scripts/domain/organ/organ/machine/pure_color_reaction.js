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
    const entity = event.entity
    const server = event.server
    if (entity.age % 1200 != 0) return
    const room = slotType == TransdimensionalMechanized ? GetTransdimensionalRoom(event.chestCavity, organIndex) : null
    if (!room) return SetPureColorReactionBonuses(entity, 0, 0, 0)
    CompactMachineUtil.insertItem(server, room, 'up', Item.of('kubejs:rainbow_compound', 64), false)

    let r = 0, g = 0, b = 0
    CompactMachineUtil.extractMatchingItems(server, room, 'down',
        stack => stack.hasTag('forge:dyes') && DyeRGBRatioConfig[stack.getId()] != null,
        stack => {
            let ratio = DyeRGBRatioConfig[stack.getId()]
            let count = stack.getCount()
            r += ratio.r * count
            g += ratio.g * count
            b += ratio.b * count
        })
    SetPureColorReactionBonuses(entity, r * 0.01, b * 0.01, g * 0.01)
}

/** @param {Internal.LivingEntity} entity @param {number} attack @param {number} armor @param {number} health */
function SetPureColorReactionBonuses(entity, attack, armor, health) {
    SetMachineBonus(entity, 'minecraft:generic.attack_damage', PureColorReactionTempAttackUpUUID, PureColorReactionTempAttackUpIdentifier, attack, 'multiply_base')
    SetMachineBonus(entity, 'minecraft:generic.armor', PureColorReactionTempArmorUpUUID, PureColorReactionTempArmorUpIdentifier, armor, 'multiply_base')
    SetMachineBonus(entity, 'minecraft:generic.max_health', PureColorReactionTempHealthUpUUID, PureColorReactionTempHealthUpIdentifier, health, 'multiply_base')
}

/** @param {OrganChestCavityUpdateStrategyCustomData} customData @param {Internal.EvaluateChestCavityJS} event */
function PureColorReactionTakeOff(customData, event) {
    SetPureColorReactionBonuses(event.entity, 0, 0, 0)
}

RegistryOrganStrategy(
    new OrganStrategyModel('kubejs:pure_color_reaction')
        .addOnlyStrategy('entity_tick', PureColorReactionEntityTick)
        .addOnlyStrategy('organ_take_off', PureColorReactionTakeOff)
)