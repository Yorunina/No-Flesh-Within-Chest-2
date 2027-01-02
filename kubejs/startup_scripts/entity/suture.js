StartupEvents.registry('item', event => {
    event.create('kubejs:needle_blank').texture('kubejs:item/specimen_press/needle_blank')
        .tooltip(Text.translatable('hunt.kubejs.suture.blank'))
})

StartupEvents.registry('block', event => {
    event.create('kubejs:suture_table').textureAll('kubejs:block/suture_table')
        .unbreakable().noDrops().noItem().lightLevel(0.6)
})

StartupEvents.registry('entity_type', event => {
    let attr = Java.loadClass('net.minecraft.world.entity.ai.attributes.Attributes')
    event.create('kubejs:suture_beast', 'entityjs:mob')
        .noEggItem().sized(3.6, 3.6).isPushable(false).clientTrackingRange(9).updateInterval(1)
        .attributes(b => {
            b.add(attr.MAX_HEALTH, 1200)
            b.add(attr.MOVEMENT_SPEED, 0.29)
            b.add(attr.FOLLOW_RANGE, 30)
            b.add(attr.KNOCKBACK_RESISTANCE, 1.0)
        })
        .modelResource(e => 'kubejs:geo/entity/suture_beast.geo.json')
        .textureResource(e => 'kubejs:textures/entity/suture_beast.png')
        .animationResource(e => 'kubejs:animations/entity/suture_beast.animation.json')
        .actionController('animation.suture_beast.')
        .defaultDeathPose(false)
        .tickDeath(m => {
            m.deathTime++
            if (!m.level.isClientSide() && m.deathTime >= 52) m.remove('killed')
        })
        .tick(m => {
            if (m.level.isClientSide()) return
            if (!m.isDeadOrDying() && m.getTarget()) m.showBossBar('kubejs:suture_beast')
            else m.hideBossBar()
        })
})