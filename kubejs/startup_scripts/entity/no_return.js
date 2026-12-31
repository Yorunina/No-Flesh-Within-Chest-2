StartupEvents.registry('entity_type', event => {
    const attr = Java.loadClass('net.minecraft.world.entity.ai.attributes.Attributes')
    event.create('kubejs:no_return', 'entityjs:mob')
        .noEggItem().sized(5.1, 4.5).isPushable(false).clientTrackingRange(12).updateInterval(1)
        .attributes(b => {
            b.add(attr.MAX_HEALTH, 96)
            b.add(attr.MOVEMENT_SPEED, 0.12)
            b.add(attr.FOLLOW_RANGE, 32)
            b.add(attr.KNOCKBACK_RESISTANCE, 1)
        })
        .modelResource(e => 'kubejs:geo/entity/no_return.geo.json')
        .textureResource(e => 'kubejs:textures/entity/no_return.png')
        .animationResource(e => 'kubejs:animations/entity/no_return.animation.json')
        .onAddedToWorld(m => {
            if (m.level.isClientSide()) return
            m.setNoGravity(true)
            if (!m.persistentData.contains('berthY')) m.persistentData.putDouble('berthY', m.y - 7)
        })
        .tick(m => {
            if (!m.level.isClientSide() && !m.isDeadOrDying() && !m.isNoAi() && global.whaleTick) global.whaleTick(m)
        })
        .defaultDeathPose(false)
        .tickDeath(m => {
            m.deathTime++
            if (m.level.isClientSide()) return
            m.setMotion(0, -0.12, 0)
            if (m.deathTime >= 42) m.remove('killed')
        })
        .actionController('animation.no_return.')
})