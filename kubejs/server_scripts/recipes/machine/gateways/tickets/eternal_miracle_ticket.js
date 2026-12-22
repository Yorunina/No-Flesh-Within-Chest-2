// priority: 500
RegistryArtificalTicketConvertConfig(new ArtificalTicketConvertConfigModel()
    .setCondition((machine, player, levelIndicator, chaosIndicator, typeIndicator, rewardList) => levelIndicator >= 20 && typeIndicator >= 50)
    .setResult((machine, player, levelIndicator, chaosIndicator, typeIndicator, rewardList) => new GatewayStackReward(Item.of('kubejs:eternal_miracle_ticket')))
)
const EternalMiracleTrialId = 'ribcage:eternal_miracle'
GatewayEvents.completed(EternalMiracleTrialId, event => {
    let player = event.initiator
    if (player) TitleManager.unlockTitle(player, 'kubejs:frost_melter')
})

ServerEvents.recipes(event => {
    registerAltarTrial('mbd2:eternal_altar/r03', EternalMiracleTrialId, 1, () => {
        /** @param {number} healthBonus @param {number} [attackBonus] */
        function seaMob(healthBonus, attackBonus) {
            /** @type {(Internal.WaveModifier$AttributeModifier | InstanceType<typeof GatewayFunctionModifier>)[]} */
            let modifiers = [GatewayUtils.buildAttributeModifier('minecraft:generic.max_health', 'addition', healthBonus)]
            if (attackBonus) modifiers.push(GatewayUtils.buildAttributeModifier('minecraft:generic.attack_damage', 'addition', attackBonus))
            modifiers.push(new GatewayFunctionModifier(entity => /** @type {Internal.AbstractDeepling} */ (entity).setMoistness(6000)))
            return modifiers
        }

        /** @param {number} amplifier */
        function frostShield(amplifier) {
            return GatewayUtils.buildEffectModifier(1, 'kubejs:frost_shield', amplifier, true, false)
        }

        return GatewayBuilder.create(EternalMiracleTrialId)
            .size(GatewaySize.LARGE)
            .color(Color.AQUA)
            .rules(GatewayDefaultRule)
            .display(GatewayDefaultBossEventSettings)
            .duration(3600).prepare(200)
            .wave(wave => {
                wave.mob('cataclysm:deepling', 10, seaMob(174, 5))
                wave.modifier(frostShield(0))
            })
            .wave(wave => {
                wave.mob('cataclysm:deepling', 3, seaMob(174, 5))
                wave.mob('cataclysm:coralssus', 3, seaMob(440))
                wave.modifier(frostShield(2))
            })
            .wave(wave => {
                wave.mob('cataclysm:deepling', 5, seaMob(374, 5))
                wave.mob('cataclysm:deepling_priest', 5, seaMob(155, 8))
                wave.modifier(frostShield(4))
            })
            .wave(wave => {
                wave.mob('cataclysm:coralssus', 3, seaMob(640))
                wave.mob('cataclysm:deepling_priest', 3, seaMob(155, 16))
                wave.modifier(frostShield(4))
            })
            .wave(wave => {
                wave.mob('cataclysm:deepling', 5, seaMob(374, 5))
                wave.mob('cataclysm:deepling_priest', 3, seaMob(155, 16))
                wave.mob('cataclysm:deepling_brute', 3, seaMob(540, 7))
                wave.modifier(frostShield(4))
            })
            .reward('kubejs:eternal_miracle', 1)
            .build()
    })
    event.custom({
        type: "mbd2:eternal_altar",
        duration: 200,
        scripted: true,
        priority: 97,
        inputs: [{"slot": 1, "item": "kubejs:eternal_miracle_ticket", "anyNbt": true}],
        outputs: []
    }).id('mbd2:eternal_altar/r03')

})
