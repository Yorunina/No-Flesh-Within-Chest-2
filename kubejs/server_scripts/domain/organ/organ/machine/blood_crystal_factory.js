// priority: 500
RegistryOrgan('kubejs:blood_crystal_factory').setRank(3)
    .addScore('chestcavity:health', 1.0)
    .addScore('chestcavity:luck', -1.0)

const BloodCrystalFactoryTempAttackUpUUID = UUID.fromString('5EADE963-94E3-4660-9A26-EF48B5B1753D')
const BloodCrystalFactoryTempAttackUpIdentifier = 'BloodCrystalFactoryAttackUp'
const BloodCrystalFactoryTempHealthUpUUID = UUID.fromString('11675F6D-0749-4D44-89D9-29B89678E0CA')
const BloodCrystalFactoryTempHealthUpIdentifier = 'BloodCrystalFactoryHealthUp'
const BloodCrystalFactoryTempArmorUpUUID = UUID.fromString('F79AD7B5-BC35-4A2C-9FD0-0DCE7968AFA6')
const BloodCrystalFactoryTempArmorUpIdentifier = 'BloodCrystalFactoryArmorUp'

/**
* 
* @param {OrganEventCustomData} customData
* @param {Internal.OpenedEntityTickJS} event 
* @param {Internal.ItemStack} organItem
* @param {number} organIndex
* @param {string} slotType
*/
function BloodCrystalFactoryEntityTick(customData, event, organItem, organIndex, slotType) {
    const entity = event.entity
    const server = event.server
    if (entity.age % 1200 != 0) return
    const available = entity.getHealth() - entity.getMaxHealth() * 0.1
    if (slotType != TransdimensionalMechanized) {
        let chestCavity = event.chestCavity
        let bloodCrystalCount = Math.min(Math.floor(available / 2), 64)
        if (bloodCrystalCount <= 0) return
        let canSetSlotList = []
        for (let i = 0; i < chestCavity.inventory.getContainerSize(); i++) if (chestCavity.inventory.getItem(i).isEmpty()) canSetSlotList.push(i)
        if (canSetSlotList.length == 0) return
        let targetIndex = RandomGet(canSetSlotList)
        let targetSlotType = chestCavity.inventoryTypeData.getSlotType(targetIndex)
        entity.setHealth(entity.getHealth() - bloodCrystalCount * 2)
        SetChestCavityOrgan(customData, chestCavity, Item.of('kubejs:blood_crystal', bloodCrystalCount), targetIndex, targetSlotType, true)
        return
    }

    const amount = Math.floor(available * 250)
    const room = GetTransdimensionalRoom(event.chestCavity, organIndex)
    if (!room || amount <= 0) return SetBloodCrystalFactoryBonuses(entity, 0, 0, 0)
    const accepted = CompactMachineUtil.fillFluid(server, room, 'up', Fluid.of('kubejs:blood_fluid', amount), 'execute')
    if (accepted > 0) entity.setHealth(entity.getHealth() - accepted / 250)

    let attack = 0, armor = 0, health = 0
    /** @type {Record<string, (count: number) => void>} */
    const serums = {
        'kubejs:alpha_pheromone_serum': count => attack += count,
        'kubejs:beta_pheromone_serum': count => armor += count,
        'kubejs:gamma_pheromone_serum': count => health += count
    }
    CompactMachineUtil.extractMatchingItems(server, room, 'down',
        stack => serums[stack.getId()] != null,
        stack => serums[stack.getId()](stack.getCount()))
    SetBloodCrystalFactoryBonuses(entity, attack, armor, health)
}

/** @param {Internal.LivingEntity} entity @param {number} attack @param {number} armor @param {number} health */
function SetBloodCrystalFactoryBonuses(entity, attack, armor, health) {
    SetMachineBonus(entity, 'minecraft:generic.attack_damage', BloodCrystalFactoryTempAttackUpUUID, BloodCrystalFactoryTempAttackUpIdentifier, attack, 'addition')
    SetMachineBonus(entity, 'minecraft:generic.armor', BloodCrystalFactoryTempArmorUpUUID, BloodCrystalFactoryTempArmorUpIdentifier, armor, 'addition')
    SetMachineBonus(entity, 'minecraft:generic.max_health', BloodCrystalFactoryTempHealthUpUUID, BloodCrystalFactoryTempHealthUpIdentifier, health, 'addition')
}

/** @param {OrganChestCavityUpdateStrategyCustomData} customData @param {Internal.EvaluateChestCavityJS} event */
function BloodCrystalFactoryTakeOff(customData, event) {
    SetBloodCrystalFactoryBonuses(event.entity, 0, 0, 0)
}

RegistryOrganStrategy(
    new OrganStrategyModel('kubejs:blood_crystal_factory')
        .addOnlyStrategy('entity_tick', BloodCrystalFactoryEntityTick)
        .addOnlyStrategy('organ_take_off', BloodCrystalFactoryTakeOff)
)