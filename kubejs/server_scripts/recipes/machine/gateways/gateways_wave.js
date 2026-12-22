// priority: 501
const GatewayDefaultBossEventSettings = new GatewayBossEventSettings(GatewayBossEventSettingsMode.BOSS_BAR, false, 'dome', 32, -1)
const GatewayCurtainBossEventSettings = new GatewayBossEventSettings(GatewayBossEventSettingsMode.BOSS_BAR, false, 'curtain', 32, -1)

const GatewayDefaultRule = new GatewayRules(8, 32, true, true, false, true, false, 0, 32, 0)

function eternalAltarUpdate(machine, nextLevel, chaosIndicator, typeIndicator, auxiliaryItem) {
    const level = machine.getLevel()
    const pos = machine.getPos()
    const altar = level.getBlockEntity(pos)
    const auxiliaryId = auxiliaryItem && !auxiliaryItem.isEmpty() ? auxiliaryItem.getId() : null
    return () => {
        if (!altar || altar.isRemoved() || !altar.equals(level.getBlockEntity(pos))) return
        let tag = altar.getUpdateTag()
        let data = tag.getCompound('workData')
        if (nextLevel != null) data.putFloat('level_indicator', nextLevel)
        if (auxiliaryId) {
            data.putFloat('chaos_indicator', Clamp(chaosIndicator + GatewayAuxiliaryMaterialChaosMap[auxiliaryId], 0, 60))
            data.putFloat('type_indicator', Clamp(typeIndicator + GatewayAuxiliaryMaterialTypeMap[auxiliaryId], 0, 60))
        }
        tag.put('workData', data)
        altar.getMetaMachine().load(tag)
        altar.setChanged()
        let state = altar.getBlockState()
        level.sendBlockUpdated(pos, state, state, 2)
    }
}

function openAltarGateway(ctx, level, player, gateway, pos) {
    let result = GatewayManager.tryOpen(level, player, gateway, pos.getX() + 0.5, pos.getY(), pos.getZ() + 0.5)
    if (result != 'SUCCESS') return ctx.error(String(result))
    level.playSound(null, pos.getX(), pos.getY(), pos.getZ(), 'block.bell.use', player.getSoundSource(), 1, 1)
    return ctx.success()
}

const GatewayAwakeStoneLevelMap = {
    'kubejs:gateways_awake_stone_1': 0,
    'kubejs:gateways_awake_stone_2': 1,
    'kubejs:gateways_awake_stone_3': 2,
    'kubejs:gateways_awake_stone_4': 3,
    'kubejs:gateways_awake_stone_5': 5,
    'kubejs:gateways_awake_stone_6': -1,
    'kubejs:gateways_awake_stone_7': -2,
    'kubejs:gateways_awake_stone_8': -3,
    'kubejs:gateways_awake_stone_9': -5,
}

const GatewayAuxiliaryMaterialTypeMap = {
    'kubejs:gateways_auxiliary_material_1': 1,
    'kubejs:gateways_auxiliary_material_2': 2,
    'kubejs:gateways_auxiliary_material_3': 5,
    'kubejs:gateways_auxiliary_material_4': 10,
    'kubejs:gateways_auxiliary_material_5': -1,
    'kubejs:gateways_auxiliary_material_6': -2,
    'kubejs:gateways_auxiliary_material_7': -5,
    'kubejs:gateways_auxiliary_material_8': -10,
    'kubejs:gateways_auxiliary_material_9': -100,
}
const GatewayAuxiliaryMaterialChaosMap = {
    'kubejs:gateways_auxiliary_material_1': 1,
    'kubejs:gateways_auxiliary_material_2': 1,
    'kubejs:gateways_auxiliary_material_3': 2,
    'kubejs:gateways_auxiliary_material_4': 5,
    'kubejs:gateways_auxiliary_material_5': 1,
    'kubejs:gateways_auxiliary_material_6': 1,
    'kubejs:gateways_auxiliary_material_7': 2,
    'kubejs:gateways_auxiliary_material_8': 5,
    'kubejs:gateways_auxiliary_material_9': -100,
}

const GatewayColorMapping = new PiecewiseMappingModel().addPiece(0, 10, Color.GREEN).addPiece(10, 20, Color.YELLOW).addPiece(20, 30, Color.RED).addPiece(30, 40, Color.LIGHT_PURPLE).addPiece(40, 50, Color.DARK_PURPLE).addPiece(50, 61, Color.AQUA)

const GatewaySizeMapping = new PiecewiseMappingModel().addPiece(0, 20, GatewaySize.SMALL).addPiece(20, 40, GatewaySize.MEDIUM).addPiece(40, 61, GatewaySize.LARGE)

const GatewayWaveCountMapping = new PiecewiseMappingModel().addPiece(0, 20, 3).addPiece(20, 40, 5).addPiece(40, 61, 7)
