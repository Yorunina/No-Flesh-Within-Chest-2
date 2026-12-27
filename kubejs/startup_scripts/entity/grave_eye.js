StartupEvents.registry('entity_type', event => {
    event.create('kubejs:grave_eye', 'minecraft:eye_of_ender')
        .noItem()
        .setSurvivalChance(1)
        .renderScale(0.55, 0.55, 0.55)
        .disableTrailParticles()
        .textureLocation(() => 'kubejs:textures/item/grave_eye.png')
        .tick(eye => {
            if (eye.level.isClientSide()) eye.level.addParticle($ParticleTypes.SOUL_FIRE_FLAME, eye.x, eye.y, eye.z, 0, 0.01, 0)
        })
})
