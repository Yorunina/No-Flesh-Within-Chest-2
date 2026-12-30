// priority: 500

RegistryOrgan('kubejs:item_drain')
    .addScore('kubejs:stress', -1)
    .setRank(2)
    .setCanSpawn(false)
const itemDrainUUID = UUID.fromString('BEC13193-1626-7A02-C1E4-CE130630EBEF')
/**
 * 处理器官事件：entity_tick。
 * @param {OrganEventCustomData} customData
 * @param {Internal.OpenedEntityTickJS} event
 * @param {Internal.ItemStack} organItem
 * @param {number} organIndex
 * @param {string} slotType
 * @returns {void}
 */
function ItemDrainEntityTick(customData, event, organItem, organIndex, slotType) {
    const player = event.entity
    const chestCavity = player.chestCavityInstance
    const ccInv = chestCavity.inventory
    const invTypeData = chestCavity.getInventoryTypeData()
    ChangeItemDamage(organItem, 1)
    let stressValue = chestCavity.getOrganScore('kubejs:stress')
    if (stressValue < 0) return
    let aboveSlot = invTypeData.getOffsetSlot(organIndex, 0, -1)
    if (!aboveSlot) return
    let aboveSlotIndex = aboveSlot.getId()
    let inputItem = ccInv.getStackInSlot(aboveSlotIndex)
    if (inputItem.isEmpty()) return
    let outputItem = null
    let fluidToAdd = null
    let drainRecipe = itemDrainOrganRecipe(inputItem)
    let itemType = inputItem.getItem()
    if (drainRecipe != null) {
        outputItem = drainRecipe.output
        fluidToAdd = drainRecipe.fluidToAdd
    } else if (itemType instanceof $BucketItem) {
        if (itemType instanceof $MobBucketItem || itemType instanceof $sulfurcubebucketitem) return
        let fluid = inputItem.getId().replace('_bucket', '')
        outputItem = Item.of('minecraft:bucket')
        fluidToAdd = Fluid.of(fluid, 1000)
    } else return
    const belt = GetFactoryBeltEffect(chestCavity) == 1
    const target = belt ? FactoryOutputSlot(chestCavity, aboveSlot, inputItem, organItem, outputItem) : null
    if (belt && !target) return
    let bundleSource = organItem
    if (target) {
        const query = chestCavity.getOrganQueryIndex()
        const spoutIndex = query.hasItem('create:mechanical_pump', false, null)
            ? query.findItem('kubejs:spout', false, null) : -1
        if (spoutIndex >= 0) {
            let spoutItem = ccInv.getStackInSlot(spoutIndex)
            if (!spoutItem.isEmpty() && spoutItem.getId() == 'kubejs:spout') bundleSource = spoutItem
        }
    }
    let bundleItem = PeekBundleItem(bundleSource)
    if (bundleItem == null) return
    // Fill a detached canister and commit only after the full amount is accepted.
    let tankHandler = GetItemFluidHandler(bundleItem)
    if (!tankHandler) return
    let amount = fluidToAdd.getAmount()
    if (tankHandler.fill(fluidToAdd, 'simulate') != amount) return
    if (tankHandler.fill(fluidToAdd, 'execute') != amount) return
    bundleSource.getNbt().getList('Items', TAG_COMPOUND).set(0, tankHandler.getContainer().save(new $CompoundTag()))
    inputItem.shrink(1)
    ChangeItemDamage(organItem, -5)
    WriteFactoryOutput(customData, player, outputItem, target, aboveSlot)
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
function ItemDrainAttributeEntityTick(customData, event, organItem, organIndex, slotType) {
    const player = event.entity
    if (!player.isPlayer()) return
    UpdateFactoryAttribute(player, organItem, 'attributeslib:life_steal', itemDrainUUID, 'ItemDrain',
        (stress, remaining) => stress * remaining / 10000)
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
function ItemDrainOrganTakeOff(customData, event, organItem, organIndex, slotType) {
    const { entity } = event
    const attributeInstance = entity.getAttribute('attributeslib:life_steal')
    if (attributeInstance) {
        attributeInstance.removeModifier(itemDrainUUID)
    }
}

RegistryOrganStrategy(
    new OrganStrategyModel('kubejs:item_drain')
        .addStrategy('entity_tick', ItemDrainEntityTick)
        .addOnlyStrategy('entity_tick', ItemDrainAttributeEntityTick, -1)
        .addOnlyStrategy('organ_take_off', ItemDrainOrganTakeOff)
)

const itemDrainRecipes = []

/**
 * 注册分液器官的物品与流体产物。
 * @param {string | null} input
 * @param {{output: Internal.ItemStack, fluidToAdd: Internal.FluidStack}} output
 * @returns {void}
 */
function registerItemDrainRecipe(input, output) {
    itemDrainRecipes.push({
        input: input,
        output: output
    })
}

/**
 * 匹配分液配方并复制物品产物。
 * @param {Internal.ItemStack} inputItem
 * @returns {{output: Internal.ItemStack, fluidToAdd: Internal.FluidStack} | null}
 */
function itemDrainOrganRecipe(inputItem) {
    for (let recipe of itemDrainRecipes) {
        if (recipe.input != null) {
            if (inputItem != recipe.input) continue
        }

        return {
            output: recipe.output.output.copy(),
            fluidToAdd: recipe.output.fluidToAdd
        }
    }

    return null
}
registerItemDrainRecipe('kubejs:second_fabritem', {
    output: Item.of('kubejs:third_fabritem'),
    fluidToAdd: Fluid.of('kubejs:other_fluid', 1000)
})
registerItemDrainRecipe('kubejs:furnace_fabritem', {
    output: Item.of('kubejs:purgatory'),
    fluidToAdd: Fluid.of('minecraft:lava', 100)
})
registerItemDrainRecipe('kubejs:burning_fabritem', {
    output: Item.of('kubejs:purgatory'),
    fluidToAdd: Fluid.of('minecraft:lava', 500)
})
