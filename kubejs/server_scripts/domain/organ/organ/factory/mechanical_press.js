// priority: 500

RegistryOrgan('kubejs:mechanical_press')
    .addScore('kubejs:stress', -1)
    .setRank(1)
    .setCanSpawn(false)
const mechanicalPressUUID = UUID.fromString('6E1F5205-9D0F-3A3C-B61E-675E162ABD55')

/**
 * 处理器官事件：entity_tick。
 * @param {OrganEventCustomData} customData
 * @param {Internal.OpenedEntityTickJS} event
 * @param {Internal.ItemStack} organItem
 * @param {number} organIndex
 * @param {string} slotType
 * @returns {void}
 */
function MechanicalPressEntityTick(customData, event, organItem, organIndex, slotType) {
    const player = event.entity
    const level = player.level
    const chestCavity = player.chestCavityInstance
    if (slotType == FastWorkingSlot) return
    const ccInv = chestCavity.inventory
    const invTypeData = chestCavity.getInventoryTypeData()
    ChangeItemDamage(organItem, 1)
    if (slotType == MachinaryLubricant) {
        let organEffect = new OragnEffectModel(organItem)
            .setPriority(organIndex)
            .setCustomText((organItem.getMaxDamage() - organItem.getDamageValue()).toFixed(0))
        SetOrganEffect(chestCavity, organEffect)
        return
    }
    let stressValue = chestCavity.getOrganScore('kubejs:stress')
    if (stressValue < 0) return
    let belowSlot = invTypeData.getOffsetSlot(organIndex, 0, 1)
    if (!belowSlot) return
    let curItem = ccInv.getStackInSlot(belowSlot.getId())
    if (curItem.isEmpty()) return
    let outputItem = null
    let recipe = mechanicalPressOrganRecipe(curItem)
    if (recipe == null) {
        let outputItemList = GetProcessingRecipeResults(level, curItem, [$CreateRecipesType.PRESSING], chestCavity, organIndex)
        if (outputItemList.length <= 0) return
        outputItem = outputItemList[0]
    } else {
        outputItem = recipe
    }
    const belt = GetFactoryBeltEffect(chestCavity) == 1
    const target = belt ? FactoryOutputSlot(chestCavity, belowSlot, curItem, organItem, outputItem) : null
    if (belt && !target) return
    curItem.shrink(1)
    ChangeItemDamage(organItem, -5)
    WriteFactoryOutput(customData, player, outputItem, target)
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
function MechanicalPressKeyActive(customData, event, organItem, organIndex, slotType) {
    const player = event.entity
    const level = player.level
    const chestCavity = player.chestCavityInstance
    const ccInv = chestCavity.inventory
    const invTypeData = chestCavity.getInventoryTypeData()
    let stressValue = chestCavity.getOrganScore('kubejs:stress')
    if (stressValue < 0) return
    if (slotType == FastWorkingSlot) {
        let belowSlot = invTypeData.getOffsetSlot(organIndex, 0, 1)
        if (!belowSlot) return
        let curItem = ccInv.getStackInSlot(belowSlot.getId())
        if (curItem.isEmpty()) return
        let itemCount = curItem.getCount()
        let testItem = curItem.copy()
        testItem.setCount(1)
        let recipe = mechanicalPressOrganRecipe(testItem)
        if (recipe == null) {
            let outputItemList = GetProcessingRecipeResults(level, testItem, [$CreateRecipesType.PRESSING], chestCavity, organIndex)
            if (outputItemList.length <= 0) return
            let fastOutput = ScaleItemOutputs(outputItemList, itemCount)
            curItem.shrink(itemCount)
            SpawnLootAtLocation(level, player.blockPosition(), fastOutput)
        } else {
            let outputItem = recipe
            outputItem.setCount(itemCount)
            curItem.shrink(itemCount)
            SpawnLootAtLocation(level, player.blockPosition(), [outputItem])
        }
    }
}

/**
 * 处理器官事件：entity_tick。
 * @param {OrganEventCustomData} customData
 * @param {Internal.OpenedEntityTickJS} event
 * @param {Internal.ItemStack} organItem
 * @param {number} organIndex
 * @param {string} slotType
 * @returns {void}
 */
function MechanicalPressAttributeEntityTick(customData, event, organItem, organIndex, slotType) {
    const player = event.entity
    if (!player.isPlayer()) return
    UpdateFactoryAttribute(player, organItem, 'minecraft:generic.attack_damage', mechanicalPressUUID, 'MechanicalPress',
        (stress, remaining) => stress * remaining / 4)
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
function MechanicalPressOrganTakeOff(customData, event, organItem, organIndex, slotType) {
    ClearCachedNativeRecipe(event.entity.chestCavityInstance, organIndex)
    const { entity } = event
    const player = event.entity
    const chestCavity = player.chestCavityInstance
    RemoveOrganEffect(chestCavity, 'kubejs:mechanical_press')
    const attributeInstance = entity.getAttribute('minecraft:generic.attack_damage')
    if (attributeInstance) {
        attributeInstance.removeModifier(mechanicalPressUUID)
    }
}

RegistryOrganStrategy(
    new OrganStrategyModel('kubejs:mechanical_press')
        .addStrategy('entity_tick', MechanicalPressEntityTick)
        .addOnlyStrategy('entity_tick', MechanicalPressAttributeEntityTick, -1)
        .addOnlyStrategy('organ_take_off', MechanicalPressOrganTakeOff)
        .addOnlyStrategy('key_active', MechanicalPressKeyActive)
)

const pressRecipes = []

/**
 * @param {string|null} input
 * @param {string} output
 */
function registerPressRecipe(input, output) {
    pressRecipes.push({
        input: input,
        output: output
    })
}

/**
 * @param {Internal.ItemStack} curItem
 * @returns {Internal.ItemStack|null}
 */
function mechanicalPressOrganRecipe(curItem) {
    for (let recipe of pressRecipes) {
        if (recipe.input != null) {
            if (curItem != recipe.input) continue
        }

        return Item.of(recipe.output)
    }

    return null
}

registerPressRecipe('kubejs:final_fabritem', 'kubejs:first_fabritem')
registerPressRecipe('biomancy:living_flesh', 'kubejs:flesh_sheet')
