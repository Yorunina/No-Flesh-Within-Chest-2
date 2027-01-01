StartupEvents.registry('sound_event', event => {
    event.create('hunt_whale:whale.call')
    event.create('hunt_whale:whale.inhale')
    event.create('hunt_whale:whale.slam')
    event.create('hunt_whale:whale.farewell')
})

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
            let data = /** @type {Internal.ServerLevel} */ (/** @type {unknown} */ (m.level)).persistentData
            let n = m.persistentData
            if (n.contains('inX') && n.contains('inZ') && String(data.getString('huntWhale')) == String(m.uuid)) {
                let x = Math.floor((16 * n.getDouble('inX') - 6 * n.getDouble('homeX')) / 10)
                let z = Math.floor((16 * n.getDouble('inZ') - 6 * n.getDouble('homeZ')) / 10)
                let dock = 'huntWhale:' + x + ',' + z
                data.remove('huntWhale')
                if (!data.contains(dock)) {
                    n.putString('whaleDock', dock)
                    data.putString(dock, String(m.uuid))
                }
            }
            m.setNoGravity(true)
            if (!n.contains('berthY')) n.putDouble('berthY', m.y - 7)
        })
        .onRemovedFromWorld(m => {
            if (m.level.isClientSide()) return
            let reason = m.getRemovalReason()
            if (!reason || !reason.shouldDestroy()) return
            let data = /** @type {Internal.ServerLevel} */ (/** @type {unknown} */ (m.level)).persistentData
            let dock = String(m.persistentData.getString('whaleDock'))
            if (dock && String(data.getString(dock)) == String(m.uuid)) data.remove(dock)
        })
        .tick(m => {
            if (!m.level.isClientSide() && !m.isDeadOrDying() && !m.isNoAi() && global.whaleTick) global.whaleTick(m)
        })
        .defaultDeathPose(false)
        .tickDeath(m => {
            m.deathTime++
            if (m.level.isClientSide()) return
            const t = m.deathTime
            if (t == 1) m.playSound(/** @type {Special.SoundEvent} */ ('hunt_whale:whale.farewell'), 2.875, 1)
            m.setMotion(0, -Math.min(0.18, t * 0.004), 0)
            if (t == 21 || t == 63) {
                const level = /** @type {Internal.ServerLevel} */ (/** @type {unknown} */ (m.level))
                level.sendParticles($ParticleTypes.CLOUD, m.x, m.y + 2, m.z, t == 21 ? 12 : 48, 2.1, 0.8, 2.1, 0.06)
            }
            if (t >= 64) m.remove('killed')
        })
        .actionController('animation.no_return.')
})