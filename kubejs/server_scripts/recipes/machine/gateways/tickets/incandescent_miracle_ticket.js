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
        let wave1 = new GatewayWave([
            GatewayUtils.buildStandardWaveEntity('minecraft:zombified_piglin', '', null, [
                GatewayUtils.buildAttributeModifier('minecraft:generic.max_health', 'addition', 180),
                GatewayUtils.buildAttributeModifier('minecraft:generic.armor', 'addition', 200),
                GatewayUtils.buildEffectModifier(1, 'kubejs:spectral_fire', 2, true, true)
            ], true, 1),
            GatewayUtils.buildStandardWaveEntity('minecraft:zombified_piglin', '', null, [
                GatewayUtils.buildAttributeModifier('minecraft:generic.max_health', 'addition', 180),
                GatewayUtils.buildAttributeModifier('minecraft:generic.armor', 'addition', 200),
            ], true, 9),
        ], [], [], 3600, 200)
        let wave2 = new GatewayWave([
            GatewayUtils.buildStandardWaveEntity('cataclysm:ignited_berserker', '', null, [
                GatewayUtils.buildAttributeModifier('minecraft:generic.max_health', 'addition', 335),
                GatewayUtils.buildAttributeModifier('minecraft:generic.armor', 'addition', 200),
                GatewayUtils.buildAttributeModifier('minecraft:generic.attack_damage', 'addition', 5),
                GatewayUtils.buildEffectModifier(1, 'kubejs:spectral_fire', 0, true, true),
            ], true, 1),
            GatewayUtils.buildStandardWaveEntity('cataclysm:ignited_berserker', '', null, [
                GatewayUtils.buildAttributeModifier('minecraft:generic.max_health', 'addition', 335),
                GatewayUtils.buildAttributeModifier('minecraft:generic.armor', 'addition', 200),
                GatewayUtils.buildAttributeModifier('minecraft:generic.attack_damage', 'addition', 5),
            ], true, 4),
        ], [], [], 3600, 200)

        let wave3 = new GatewayWave([
            GatewayUtils.buildStandardWaveEntity('cataclysm:ignited_berserker', '', null, [
                GatewayUtils.buildAttributeModifier('minecraft:generic.max_health', 'addition', 335),
                GatewayUtils.buildAttributeModifier('minecraft:generic.armor', 'addition', 200),
                GatewayUtils.buildAttributeModifier('minecraft:generic.attack_damage', 'addition', 5),
                GatewayUtils.buildEffectModifier(1, 'kubejs:spectral_fire', 0, true, true),
            ], true, 1),
            GatewayUtils.buildStandardWaveEntity('cataclysm:ignited_berserker', '', null, [
                GatewayUtils.buildAttributeModifier('minecraft:generic.max_health', 'addition', 335),
                GatewayUtils.buildAttributeModifier('minecraft:generic.armor', 'addition', 200),
                GatewayUtils.buildAttributeModifier('minecraft:generic.attack_damage', 'addition', 5),
            ], true, 3),
            GatewayUtils.buildStandardWaveEntity('cataclysm:ignited_revenant', '', null, [
                GatewayUtils.buildAttributeModifier('minecraft:generic.max_health', 'addition', 520),
                GatewayUtils.buildAttributeModifier('minecraft:generic.armor', 'addition', 200),
                GatewayUtils.buildAttributeModifier('minecraft:generic.attack_damage', 'addition', 8),
            ], true, 1),
        ], [], [], 3600, 200)

        let wave4 = new GatewayWave([
            GatewayUtils.buildStandardWaveEntity('cataclysm:ignited_berserker', '', null, [
                GatewayUtils.buildAttributeModifier('minecraft:generic.max_health', 'addition', 335),
                GatewayUtils.buildAttributeModifier('minecraft:generic.armor', 'addition', 200),
                GatewayUtils.buildAttributeModifier('minecraft:generic.attack_damage', 'addition', 5),
                GatewayUtils.buildEffectModifier(1, 'kubejs:spectral_fire', 0, true, true),
                GatewayUtils.buildEffectModifier(1, 'minecraft:invisibility', 0, true, true),
            ], true, 1),
            GatewayUtils.buildStandardWaveEntity('cataclysm:ignited_berserker', '', null, [
                GatewayUtils.buildAttributeModifier('minecraft:generic.max_health', 'addition', 335),
                GatewayUtils.buildAttributeModifier('minecraft:generic.armor', 'addition', 200),
                GatewayUtils.buildAttributeModifier('minecraft:generic.attack_damage', 'addition', 5),
            ], true, 3),
            GatewayUtils.buildStandardWaveEntity('cataclysm:ignited_revenant', '', null, [
                GatewayUtils.buildAttributeModifier('minecraft:generic.max_health', 'addition', 520),
                GatewayUtils.buildAttributeModifier('minecraft:generic.armor', 'addition', 200),
                GatewayUtils.buildAttributeModifier('minecraft:generic.attack_damage', 'addition', 8),
            ], true, 1),
        ], [], [], 3600, 200)

        let wave5 = new GatewayWave([
            GatewayUtils.buildStandardWaveEntity('cataclysm:ignited_berserker', '', null, [
                GatewayUtils.buildAttributeModifier('minecraft:generic.max_health', 'addition', 135),
                GatewayUtils.buildAttributeModifier('minecraft:generic.armor', 'addition', 200),
                GatewayUtils.buildAttributeModifier('minecraft:generic.attack_damage', 'addition', 5),
                GatewayUtils.buildEffectModifier(1, 'kubejs:spectral_fire', 0, true, true),
            ], true, 1),
            GatewayUtils.buildStandardWaveEntity('cataclysm:ignited_berserker', '', null, [
                GatewayUtils.buildAttributeModifier('minecraft:generic.max_health', 'addition', 135),
                GatewayUtils.buildAttributeModifier('minecraft:generic.armor', 'addition', 200),
                GatewayUtils.buildAttributeModifier('minecraft:generic.attack_damage', 'addition', 5),
            ], true, 9),
            GatewayUtils.buildStandardWaveEntity('cataclysm:ignis', '', GatewayNBTEntityBaby, [
                GatewayUtils.buildAttributeModifier('minecraft:generic.max_health', 'addition', 1550),
                GatewayUtils.buildAttributeModifier('minecraft:generic.armor', 'addition', 200),
                GatewayUtils.buildEffectModifier(1, 'brewery:toxictouch', 0, true, false),
            ], true, 10)
        ], [], [], 3600, 200)

        return new GatewayNormal(
            GatewaySize.LARGE,
            Color.DARK_RED,
            [wave1, wave2, wave3, wave4, wave5],
            [new GatewayStackReward(Item.of('kubejs:incandescent_miracle'))],
            [],
            GatewaySpawnAlgorithm.OPEN_FIELD,
            GatewayDefaultRule,
            GatewayCurtainBossEventSettings)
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
