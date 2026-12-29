// priority: 501
/**
 * 永恒熏香镌刻方法，优先级需要高些，推荐10
 * @param {OrganEventCustomData} customData
 * @param {Internal.EvaluateChestCavityJS} event 
 * @param {Internal.ItemStack} organItem
 * @param {number} organIndex
 * @param {string} slotType
 */
function RelicsOrganScoreChestCavityUpdate(customData, event, organItem, organIndex, slotType) {
    const chestCavity = event.chestCavity
    const nbt = organItem.getOrCreateTag()
    if (slotType != AwakeRelicsSlot) return
    if (!nbt.contains('relicsOrganScore')) return
    const relicsOrganScore = nbt.getCompound('relicsOrganScore')
    relicsOrganScore.getAllKeys().forEach(key => {
        const score = new $OriginRL(key)
        chestCavity.setOrganScore(score, chestCavity.getOrganScore(score) + relicsOrganScore.getFloat(key))
    })
}