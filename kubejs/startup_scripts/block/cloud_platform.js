StartupEvents.registry('block', event => {
    const cloud = event.create('kubejs:cloud_platform', 'basic')
        .noItem().noDrops().soundType('snow').hardness(0)
        .defaultTranslucent()
        .textureAll('kubejs:block/cloud_platform')
        .property(BlockProperties.AGE_2)
        .fallenOn(ctx => { ctx.entity.fallDistance = 0 })
        .blockEntity(info => info.serverTick(CloudPlatformTick))
    cloud.blockstateJson = {
        variants: {
            'age=0': { model: 'kubejs:block/cloud_platform' },
            'age=1': { model: 'kubejs:block/cloud_platform_thin' },
            'age=2': { model: 'kubejs:block/cloud_platform_wisp' }
        }
    }
})

function CloudPlatformTick(be) {
    const level = be.level
    const pos = be.blockPos
    const left = be.data.getLong('expires') - level.time
    if (left <= 0) {
        level.removeBlock(pos, false)
        return
    }
    if (left > 60) return
    const state = be.getBlockState()
    const age = left > 20 ? 1 : 2
    if (state.getValue(BlockProperties.AGE_2).intValue() != age) {
        level.setBlockAndUpdate(pos, state.setValue(BlockProperties.AGE_2, Int2Integer(age)))
    }
    if (left % 10 == 0) {
        level.sendParticles($ParticleTypes.CLOUD, pos.x + 0.5, pos.y + 1, pos.z + 0.5, 1, 0.4, 0.1, 0.4, 0.02)
    }
}
