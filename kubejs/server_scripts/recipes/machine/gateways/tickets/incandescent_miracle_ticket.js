// priority: 500
RegistryArtificalTicketConvertConfig(new ArtificalTicketConvertConfigModel()
    .setCondition((machine, player, levelIndicator, chaosIndicator, typeIndicator, rewardList) => levelIndicator >= 20 && typeIndicator >= 20 && typeIndicator < 30)
    .setResult((machine, player, levelIndicator, chaosIndicator, typeIndicator, rewardList) => new GatewayStackReward(Item.of('kubejs:incandescent_miracle_ticket')))
)
const IncandescentMiracleTrialId = 'ribcage:incandescent_miracle'
GatewayEvents.completed(IncandescentMiracleTrialId, event => {
    let player = event.initiator
    if (player) TitleManager.unlockTitle(player, 'kubejs:blast_soul')
})

ServerEvents.recipes(event => {
    registerAltarTrial('mbd2:eternal_altar/r04', IncandescentMiracleTrialId, 1, () => {
        /** @param {number} healthBonus @param {number} [attackBonus] */
        function armored(healthBonus, attackBonus) {
            /** @type {(Internal.WaveModifier$AttributeModifier | ReturnType<typeof GatewayUtils.buildEffectModifier>)[]} */
            let modifiers = [
                GatewayUtils.buildAttributeModifier('minecraft:generic.max_health', 'addition', healthBonus),
                GatewayUtils.buildAttributeModifier('minecraft:generic.armor', 'addition', 200)
            ]
            if (attackBonus) modifiers.push(GatewayUtils.buildAttributeModifier('minecraft:generic.attack_damage', 'addition', attackBonus))
            return modifiers
        }

        /** @param {number} amplifier */
        function spectralFire(amplifier) {
            return GatewayUtils.buildEffectModifier(1, 'kubejs:spectral_fire', amplifier, true, true)
        }

        return GatewayBuilder.create(IncandescentMiracleTrialId)
            .size(GatewaySize.LARGE)
            .color(Color.DARK_RED)
            .rules(GatewayDefaultRule)
            .display(GatewayCurtainBossEventSettings)
            .duration(3600).prepare(200)
            .wave(wave => {
                wave.mob('minecraft:zombified_piglin', 1, armored(180).concat(spectralFire(2)))
                wave.mob('minecraft:zombified_piglin', 9, armored(180))
            })
            .wave(wave => {
                wave.mob('cataclysm:ignited_berserker', 1, armored(335, 5).concat(spectralFire(0)))
                wave.mob('cataclysm:ignited_berserker', 4, armored(335, 5))
            })
            .wave(wave => {
                wave.mob('cataclysm:ignited_berserker', 1, armored(335, 5).concat(spectralFire(0)))
                wave.mob('cataclysm:ignited_berserker', 3, armored(335, 5))
                wave.mob('cataclysm:ignited_revenant', 1, armored(520, 8))
            })
            .wave(wave => {
                let invisibility = GatewayUtils.buildEffectModifier(1, 'minecraft:invisibility', 0, true, true)
                wave.mob('cataclysm:ignited_berserker', 1, armored(335, 5).concat(spectralFire(0), invisibility))
                wave.mob('cataclysm:ignited_berserker', 3, armored(335, 5))
                wave.mob('cataclysm:ignited_revenant', 1, armored(520, 8))
            })
            .wave(wave => {
                let toxicTouch = GatewayUtils.buildEffectModifier(1, 'brewery:toxictouch', 0, true, false)
                wave.mob('cataclysm:ignited_berserker', 1, armored(135, 5).concat(spectralFire(0)))
                wave.mob('cataclysm:ignited_berserker', 9, armored(135, 5))
                wave.mob('cataclysm:ignis', 10, armored(1550).concat(toxicTouch), GatewayNBTEntityBaby)
            })
            .reward('kubejs:incandescent_miracle', 1)
            .build()
    })
    event.custom({
        type: "mbd2:eternal_altar",
        duration: 200,
        scripted: true,
        priority: 96,
        inputs: [{"slot": 1, "item": "kubejs:incandescent_miracle_ticket", "anyNbt": true}],
        outputs: []
    }).id('mbd2:eternal_altar/r04')

})
