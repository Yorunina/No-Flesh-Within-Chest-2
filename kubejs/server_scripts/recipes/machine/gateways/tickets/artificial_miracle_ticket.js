// priority: 500
const ArtificialMiracleTrialId = 'ribcage:artificial_miracle'
GatewayEvents.completed(ArtificialMiracleTrialId, submitAltarTrial)

ServerEvents.recipes(event => {
    registerAltarTrial('mbd2:eternal_altar/r02', ArtificialMiracleTrialId, 1, (machine, player, stats) => buildRolledAltarGateway(machine, player, stats, {
        entityTypes: tier => Math.floor(tier / 20 + 2),
        points: (tier, i) => 100 * i + 250 + tier * 20 * (1 + i * 0.2),
        rewards: eternalAltarGatewayArtificialTicketReward,
        display: GatewayCurtainBossEventSettings
    }))
    event.custom({
        type: "mbd2:eternal_altar",
        duration: 200,
        scripted: true,
        priority: 98,
        inputs: [{"slot": 1, "item": "kubejs:artificial_miracle_ticket", "anyNbt": true}],
        outputs: []
    }).id('mbd2:eternal_altar/r02')

})


/**
 * @param {CustomMachine} machine
 * @param {Player} player
 * @param {Number} levelIndicator
 * @param {Number} chaosIndicator
 * @param {Number} typeIndicator
 * @param {Internal.List<Internal.Reward>} rewardList
 */
function artificalTicketConvert(machine, player, levelIndicator, chaosIndicator, typeIndicator, rewardList) {
    for (let config of ArtificalTicketConvertConfigList) {
        if (config.isMatch(machine, player, levelIndicator, chaosIndicator, typeIndicator, rewardList)) {
            rewardList.push(config.apply(machine, player, levelIndicator, chaosIndicator, typeIndicator, rewardList))
            break
        }
    }
}


/**
 *
 * @param {CustomMachine} machine
 * @param {Player} player
 * @param {Number} levelIndicator
 * @param {Number} chaosIndicator
 * @param {Number} typeIndicator
 * @param {Internal.ItemStack} extractantItem
 * @param {Internal.ItemStack} auxiliaryItem
 * @returns {Internal.List<Internal.Reward>}
 */
function eternalAltarGatewayArtificialTicketReward(machine, player, levelIndicator, chaosIndicator, typeIndicator, extractantItem, auxiliaryItem) {
    const rewardList = []
    const data = machine.getData()
    if (!data) return rewardList
    // 应用auxiliaryItem
    if (auxiliaryItem && !auxiliaryItem.isEmpty()) {
        rewardList.push(new GatewayFunctionReward(eternalAltarUpdate(machine, null, chaosIndicator, typeIndicator, auxiliaryItem)))
    } else {
        data.putFloat('chaos_indicator', Clamp(chaosIndicator - 1, 0, 60))
    }
    // Ticket特殊掉落物
    artificalTicketConvert(machine, player, levelIndicator, chaosIndicator, typeIndicator, rewardList)

    // 应用extractantItem策略
    if (!extractantItem || extractantItem.isEmpty()) return rewardList
    const customData = {}
    customData.rewardList = []
    customData.levelIndicator = levelIndicator
    customData.chaosIndicator = chaosIndicator
    customData.typeIndicator = typeIndicator
    GatewayExtractantStrategy.run([extractantItem.getId()], [machine, levelIndicator, chaosIndicator, typeIndicator, extractantItem, auxiliaryItem], customData)
    DamageItem(extractantItem)
    return rewardList.concat(customData.rewardList)
}
