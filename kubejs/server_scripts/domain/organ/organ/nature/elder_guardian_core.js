// priority: 500
const $InfinityWarpLogic = Java.loadClass('net.lerariemann.infinity.util.teleport.WarpLogic')

RegistryOrgan('kubejs:elder_guardian_core').setRank(3)
    .addScore('chestcavity:nerves', 1)
    .addScore('chestcavity:luck', 1)

/**
* @param {OrganChestCavityUpdateStrategyCustomData} customData
* @param {Internal.NetworkEventJS} event
* @param {Internal.ItemStack} organItem
* @param {number} organIndex
* @param {string} slotType
*/
function ElderGuardianCoreKeyActive(customData, event, organItem, organIndex, slotType) {
    const player = event.player
    const target = event.level.getDimension() == 'infinity:missingno' ? 'minecraft:overworld' : 'infinity:missingno'
    $InfinityWarpLogic.requestWarp(player, new ResourceLocation(target), false)

    player.addItemCooldown(organItem, 20 * 60)
}

RegistryOrganStrategy(
    new OrganStrategyModel('kubejs:elder_guardian_core')
        .addOnlyStrategy('key_active', ElderGuardianCoreKeyActive)
)