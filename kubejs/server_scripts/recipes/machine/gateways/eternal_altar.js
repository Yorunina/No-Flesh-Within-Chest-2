// priority: 500
const EternalAltarTrialId = 'ribcage:eternal_altar'
GatewayEvents.completed(EternalAltarTrialId, submitAltarTrial)

ServerEvents.recipes(event => {
    MBDWork.on('mbd2:eternal_altar/r01', 'start', ctx => {
        const awake = ctx.getItemStored('input_awake')
        ctx.getData().putFloat('levelModifier', GatewayAwakeStoneLevelMap[awake.getId()] || 0)
        return true
    })
    registerAltarTrial('mbd2:eternal_altar/r01', EternalAltarTrialId, 2, (machine, player, stats) => buildRolledAltarGateway(machine, player, stats, {
        entityTypes: tier => Math.floor(tier / 20 + 1 + Math.floor(Math.random() * 2)),
        points: (tier, i) => 20 * i + 200 + tier * 20 * (0.9 + i * 0.1),
        rewards: eternalAltarGatewayReward,
        display: GatewayDefaultBossEventSettings
    }))
    event.custom({
        type: "mbd2:eternal_altar",
        duration: 200,
        scripted: true,
        priority: 99,
        inputs: [{"slot": 1, "tag": "kubejs:gateways_awake_stone", "anyNbt": true}],
        outputs: []
    }).id('mbd2:eternal_altar/r01')

})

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
function eternalAltarGatewayReward(machine, player, levelIndicator, chaosIndicator, typeIndicator, extractantItem, auxiliaryItem) {
    const rewardList = []
    const data = machine.getData()
    if (!data) return rewardList
    // 应用LevelModifier
    let levelModifier = 0
    if (data.contains('levelModifier')) {
        levelModifier = data.getFloat('levelModifier')
        data.remove('levelModifier')
    }
    let nextLevel = Clamp(levelIndicator + levelModifier, 0, 60)
    rewardList.push(new GatewayFunctionReward(eternalAltarUpdate(machine, nextLevel, chaosIndicator, typeIndicator, auxiliaryItem)))
    if (!auxiliaryItem || auxiliaryItem.isEmpty()) {
        data.putFloat('chaos_indicator', Clamp(chaosIndicator - levelModifier - 1, 0, 60))
    }

    // 门扉常规奖励
    rewardList.push(eternalAltarGatewayTypeStackReward(levelIndicator, chaosIndicator, typeIndicator))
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
