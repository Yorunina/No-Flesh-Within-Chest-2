// priority: 500
/**
 * @param {Object} customData
 * @param {Internal.LootContextJS} event
 * @param {Object} effectSource
 */
function AutoSmashBlockLoot(customData, event, effectSource) {
    const entity = event.entity
    if (!entity || !entity.isLiving()) return
    const level = event.level
    const block = event.destroyedBlock
    if (!block) return
    let effectLevel = effectSource.level
    if (effectLevel <= 0) return
    let newLoot = []
    event.loot.forEach(pItem => {
        let processingInv = new $ProcessingInventory(pCtx => { })
        processingInv.insertItem(pItem, false)
        let warpper = new $RecipeWrapper(processingInv)
        let curshingRecipe = $CreateRecipesType.CRUSHING.find(warpper, level)
        if (!curshingRecipe.isPresent()) {
            curshingRecipe = $CreateRecipesType.MILLING.find(warpper, level)
        }
        if (!curshingRecipe.isPresent()) return newLoot.push(pItem)
        for (let i = 0; i < pItem.getCount(); i++) {
            /**@type {Internal.ItemStack[]} */
            let pResult = curshingRecipe.get().rollResults()
            if (pResult.length <= 0) {
                newLoot.push(pItem.copyWithCount(1))
                continue
            }
            newLoot = newLoot.concat(pResult)
        }
    })
    if (newLoot.length > 0) {
        event.loot.clear()
        event.loot.addAll(newLoot)
    }
}

RegistryTetraEffectStrategy(
    new TetraEffectStrategyModel('kubejs:auto_smash')
        .addOnlyStrategy('block_loot', AutoSmashBlockLoot, ['mainhand', 'offhand'])
)
