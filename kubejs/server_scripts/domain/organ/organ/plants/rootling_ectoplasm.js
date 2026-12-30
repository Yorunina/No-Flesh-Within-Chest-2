// priority: 500
const RootlingHarvestTargets = BlockFilter.or(BlockFilter.supportsBonemeal(), BlockFilter.hasBlockEntity(),
    BlockFilter.property('age', '2'), BlockFilter.property('age', '7'))
RegistryOrgan('kubejs:rootling_ectoplasm').setRank(4)
    .addScore('kubejs:extreme_fitness', 2)
    .addScore('kubejs:photosynthesis', 1)

/**
* @param {OrganChestCavityUpdateStrategyCustomData} customData
* @param {Internal.OpenedEntityTickJS} event 
* @param {Internal.ItemStack} organItem
* @param {number} organIndex
* @param {string} slotType
*/
function RootlingEctoplasmEntityTick(customData, event, organItem, organIndex, slotType) {
    const entity = event.entity
    const level = event.level
    const chestCavity = event.chestCavity
    if (entity.isPlayer() && !entity.isCrouching()) return
    const query = chestCavity.getOrganQueryIndex()
    const hasHarvester = query.hasItem('kubejs:tentacles_harvester', true, null)
    const keepGrowth = hasHarvester && query.hasItem('kubejs:whirlisprig_star_gem', true, null)
    const point = MAAPos.xyz(entity)
    const center = new BlockPos(Math.floor(point.x), Math.ceil(point.y), Math.floor(point.z))
    const targets = hasHarvester ? RootlingHarvestTargets : BlockFilter.bonemealable()
    BlockQuery.forEachRing(level, center, 4, targets, (pos, state) => {
        TryBonemeal(level, pos, entity, 'minecraft:glow', false, hasHarvester ? undefined : state)
        if (!hasHarvester) return

        let age = null
        if (state.hasProperty(BlockProperties.AGE_2) && state.getValue(BlockProperties.AGE_2).intValue() == 2) {
            age = BlockProperties.AGE_2
        } else if (state.hasProperty(BlockProperties.AGE_7) && state.getValue(BlockProperties.AGE_7).intValue() == 7 && !(state.block instanceof $StemGrownBlock)) {
            age = BlockProperties.AGE_7
        }
        let drop = /** @param {Internal.ItemStack} item */ item => $Containers.dropItemStack(level, pos.x, pos.y, pos.z, item)
        if (age) {
            let context = new $LootParamsBuilder(level)
                .withParameter($LootContextParams.ORIGIN, MAAPos.vec(pos))
                .withParameter($LootContextParams.BLOCK_STATE, state)
                .withParameter($LootContextParams.THIS_ENTITY, entity)
                .withParameter($LootContextParams.TOOL, entity.getMainHandItem())
            state.getDrops(context).forEach(drop)
            SpawnBonemealParticles(level, pos, 'minecraft:glow')
            if (!keepGrowth) level.setBlockAndUpdate(pos, state.setValue(age, Int2Integer(0)))
            return
        }
        let crop = level.getBlockEntity(pos)
        if (!(crop instanceof $CropBlockEntity) || !crop.canBeHarvested()) return
        crop.getHarvestProducts(drop)
        SpawnBonemealParticles(level, pos, 'minecraft:glow')
        if (!keepGrowth) crop.setGrowthStage(crop.getPlant().getGrowthStageAfterHarvest())
        crop.getPlant().onHarvest(crop, entity)
    })
}

RegistryOrganStrategy(
    new OrganStrategyModel('kubejs:rootling_ectoplasm')
        .addOnlyStrategy('entity_tick', RootlingEctoplasmEntityTick)
)

