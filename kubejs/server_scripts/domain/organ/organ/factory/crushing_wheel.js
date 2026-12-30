// priority: 500

RegistryOrgan('kubejs:crushing_wheel')
    .addScore('kubejs:stress', -1)
    .setRank(2)
    .setCanSpawn(true)
const crushingWheelUUID = UUID.fromString('10381375-F52C-FE3C-07EB-1853B244CCAA')
/**
 * 处理器官事件：entity_tick。
 * @param {OrganEventCustomData} customData
 * @param {Internal.OpenedEntityTickJS} event
 * @param {Internal.ItemStack} organItem
 * @param {number} organIndex
 * @param {string} slotType
 * @returns {void}
 */
function CrushingWheelEntityTick(customData, event, organItem, organIndex, slotType) {
    const player = event.entity
    const level = player.level
    const chestCavity = player.chestCavityInstance
    if (slotType == FastWorkingSlot) return
    ChangeItemDamage(organItem, 1)
    let stressValue = chestCavity.getOrganScore('kubejs:stress')
    if (stressValue < 0) return
    let groups = GetBundleIngredientGroups(organItem)
    if (groups.length != 1) return
    const input = groups[0].item
    const outputs = crushingWheelOrganRecipe(input) || GetProcessingRecipeResults(level, input,
        [$CreateRecipesType.CRUSHING, $CreateRecipesType.MILLING], chestCavity, organIndex)
    if (!outputs.length) return

    let target = null
    let below = false
    if (GetFactoryBeltEffect(chestCavity) == 1) {
        below = groups[0].count == 1 && organItem.getNbt().contains('otherbeltmode')
        target = chestCavity.getInventoryTypeData().getOffsetSlot(organIndex, below ? 0 : 1, 1)
        if (!target) return
        const inventory = chestCavity.inventory
        if (below && !inventory.getStackInSlot(target.getId()).isEmpty()) return
        if (!inventory.canMergeAt(target.getId(), outputs[0])) return
    }
    if (!ConsumeBundleIngredients(organItem, groups, [1])) return
    ChangeItemDamage(organItem, -5)
    if (target) SetChestCavityOutput(customData, chestCavity, outputs[0], target.getId(), below)
    const drops = target ? outputs.slice(1) : outputs
    if (drops.length) SpawnLootAtLocation(level, player.blockPosition(), drops)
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
function CrushingWheelKeyActive(customData, event, organItem, organIndex, slotType) {
    const player = event.entity
    const level = player.level
    const chestCavity = player.chestCavityInstance
    let stressValue = chestCavity.getOrganScore('kubejs:stress')
    if (stressValue < 0) return
    if (slotType == FastWorkingSlot) {
        let groups = GetBundleIngredientGroups(organItem)
        if (groups.length != 1) {
            return
        }
        let curItem = groups[0].item
        if (curItem.isEmpty()) return
        let itemCount = groups[0].count
        let testItem = curItem.copy()
        testItem.setCount(1)
        let recipe = crushingWheelOrganRecipe(testItem)
        let outputItemList = null
        if (recipe == null) {
            outputItemList = GetProcessingRecipeResults(level, testItem, [$CreateRecipesType.CRUSHING, $CreateRecipesType.MILLING], chestCavity, organIndex)
        } else {
            outputItemList = recipe
        }
        if (outputItemList.length <= 0) return
        let fastOutputs = ScaleItemOutputs(outputItemList, itemCount)
        if (!ConsumeBundleIngredients(organItem, groups, [itemCount])) return
        SpawnLootAtLocation(level, player.blockPosition(), fastOutputs)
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
function CrushingWheelAttributeEntityTick(customData, event, organItem, organIndex, slotType) {
    const player = event.entity
    if (!player.isPlayer()) return
    UpdateFactoryAttribute(player, organItem, 'minecraft:generic.attack_damage', crushingWheelUUID, 'CrushingWheel',
        (stress, remaining) => player.mainHandItem.hasTag('forge:tools/wrench') ? stress * remaining / 2 : null)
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
function CrushingWheelOrganTakeOff(customData, event, organItem, organIndex, slotType) {
    ClearCachedNativeRecipe(event.entity.chestCavityInstance, organIndex)
    let attribute = event.entity.getAttribute('minecraft:generic.attack_damage')
    if (attribute) attribute.removeModifier(crushingWheelUUID)
}

RegistryOrganStrategy(
    new OrganStrategyModel('kubejs:crushing_wheel')
        .addStrategy('entity_tick', CrushingWheelEntityTick)
        .addOnlyStrategy('key_active', CrushingWheelKeyActive)
        .addOnlyStrategy('entity_tick', CrushingWheelAttributeEntityTick, -1)
        .addOnlyStrategy('organ_take_off', CrushingWheelOrganTakeOff)
)

const crushingRecipes = []

/**
 * @param {string|null} input
 * @param {Internal.ItemStack[]} output
 */
function registerCrushingRecipe(input, output) {
    crushingRecipes.push({
        input: input,
        output: output
    })
}

/**
 * @param {Internal.ItemStack} curItem
 * @returns {Internal.ItemStack[]|null}
 */
function crushingWheelOrganRecipe(curItem) {
    let list = []

    for (let recipe of crushingRecipes) {
        if (recipe.input != null) {
            if (curItem != recipe.input) continue
        }
        for (let item of recipe.output) {
            list.push(item.copy())
        }
        return list
    }

    return null
}

registerCrushingRecipe('kubejs:dried_taste_worm', [Item.of('kubejs:taste_worm_powder', 3)])
registerCrushingRecipe('minecraft:nether_wart_block', [Item.of('biomancy:nutrient_paste', 9), Item.of('biomancy:nutrient_paste', 9)])
