// priority: 500

RegistryOrgan('kubejs:belt_connecter').setRank(4).setCanSpawn(false)

/**
 * 处理器官事件：organ_take_on。
 * @param {OrganChestCavityUpdateStrategyCustomData} customData
 * @param {Internal.EvaluateChestCavityJS} event
 * @param {Internal.ItemStack} organItem
 * @param {number} organIndex
 * @param {string} slotType
 * @returns {void}
 */
function BeltConnecterOrganTakeOn(customData, event, organItem, organIndex, slotType) {
    const player = event.entity
    const chestCavity = player.chestCavityInstance
    if (slotType == AutomationSlot) {
        SetCustomDataMap(chestCavity, 'beltEnabled', 1)
        let organEffect = new OragnEffectModel(organItem).setPriority(organIndex).setCustomText('ON')
        SetOrganEffect(chestCavity, organEffect)
    }
}

/**
 * 处理器官事件：key_active。
 * @param {OrganEventCustomData} customData
 * @param {Internal.NetworkEventJS} event
 * @param {Internal.ItemStack} organItem
 * @param {number} organIndex
 * @param {string} slotType
 * @returns {void}
 */
function BeltConnecterKeyActive(customData, event, organItem, organIndex, slotType) {
    const player = event.player
    const chestCavity = player.chestCavityInstance
    if (slotType == AutomationSlot) {
        const beltEffect = GetFactoryBeltEffect(chestCavity)
        const mode = beltEffect > 0 ? 0 : 1
        SetCustomDataMap(chestCavity, 'beltEnabled', mode)
        let organEffect = new OragnEffectModel(organItem).setPriority(organIndex).setCustomText(beltEffect > 0 ? 'OFF' : 'ON')
        SetOrganEffect(chestCavity, organEffect)
        player.addItemCooldown(organItem, 20 * 2)
    }
}

/**
 * 处理器官事件：organ_take_off。
 * @param {OrganChestCavityUpdateStrategyCustomData} customData
 * @param {Internal.EvaluateChestCavityJS} event
 * @param {Internal.ItemStack} organItem
 * @param {number} organIndex
 * @param {string} slotType
 * @returns {void}
 */
function BeltConnecterOrganTakeOff(customData, event, organItem, organIndex, slotType) {
    const player = event.entity
    const chestCavity = player.chestCavityInstance
    const query = chestCavity.getOrganQueryIndex()
    if (!query.hasItem('kubejs:belt_connecter', true, AutomationSlot)
        && !query.hasItem('kubejs:mechanized_belt', true, MachinaryLubricant)) {
        RemoveCustomDataMap(chestCavity, 'beltEnabled')
    }
    RemoveOrganEffect(chestCavity, 'kubejs:belt_connecter')
}

RegistryOrganStrategy(
    new OrganStrategyModel('kubejs:belt_connecter')
        .addOnlyStrategy('organ_take_on', BeltConnecterOrganTakeOn)
        .addOnlyStrategy('organ_take_off', BeltConnecterOrganTakeOff)
        .addOnlyStrategy('key_active', BeltConnecterKeyActive)
)

/**
 * 从索引检查传送带安装状态，并读取 KJS 保存的主动开关。
 * @param {Internal.ChestCavityInstance} chestCavity
 * @returns {number}
 */
function GetFactoryBeltEffect(chestCavity) {
    const query = chestCavity.getOrganQueryIndex()
    if (query.hasItem('kubejs:belt_connecter', true, AutomationSlot)
        || query.hasItem('kubejs:mechanized_belt', true, MachinaryLubricant)) {
        return GetCustomDataMap(chestCavity, 'beltEnabled', 1)
    }
    return 0
}

function FactoryOutputSlot(chestCavity, inputSlot, input, organ, output) {
    if (input.getCount() == 1 && organ.hasNBT() && organ.getNbt().contains('otherbeltmode')) return inputSlot
    const target = chestCavity.getInventoryTypeData().getOffsetSlot(inputSlot.getId(), 1, 0)
    return target && chestCavity.inventory.canMergeAt(target.getId(), output) ? target : null
}

function WriteFactoryOutput(customData, player, output, target, inputSlot = null) {
    if (!target) {
        SpawnLootAtLocation(player.level, player.blockPosition(), [output])
        return
    }
    const chestCavity = player.chestCavityInstance
    const update = !inputSlot || target.getId() == inputSlot.getId()
        || !chestCavity.getOrganQueryIndex().hasItem('kubejs:factory_heart', true, FactoryCoreSlot)
    SetChestCavityOutput(customData, chestCavity, output, target.getId(), update)
}

function UpdateFactoryAttribute(player, organ, attribute, uuid, name, amount) {
    const instance = player.getAttribute(attribute)
    if (!instance) return
    const stress = player.chestCavityInstance.getOrganScore('kubejs:stress')
    const value = stress < 0 || organ.getDamageValue() == 100 ? null : amount(stress, organ.getMaxDamage() - organ.getDamageValue())
    if (value == null) instance.removeModifier(uuid)
    else MAAUtils.updateAttributeModifier(instance, uuid, name, value, $Operation.ADDITION)
}
