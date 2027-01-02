RenderJSEvents.bossBar(event => {
    event.create('kubejs:suture_beast')
        .frame('kubejs:textures/gui/boss/suture_frame.png')
        .fill('kubejs:textures/gui/boss/suture_fill.png')
        .size(200, 16).progressArea(13, 6, 174, 4).showName(true)
})

EntityJSEvents.clientActions(event => {
    const particles = Java.loadClass('net.minecraft.core.particles.ParticleTypes')
    const Chip = Java.loadClass('net.minecraft.core.particles.BlockParticleOption')
    const Blocks = Java.loadClass('net.minecraft.world.level.block.Blocks')
    const pi = Math.acos(-1)
    const art = 'kubejs:textures/fx/suture/'
    function mark(ctx) {
        let a = ctx.area, initial = ctx.tick, left = ctx.contact - initial
        if (!a || left <= 0) return
        let yaw = Math.atan2(-a.dx, a.dz), y = a.y + 0.055, size = a.radius * 2
        if (a.length > 0) {
            RenderJSEffects.playWorld(ctx.key, ctx.mob, left, art + 'lane.png', fx => {
                fx.quad(a.x + a.dx * a.length / 2, y, a.z + a.dz * a.length / 2, size, a.length, yaw, false, 0.95, 0, 0, 1, 1)
            })
            RenderJSEffects.playWorld(ctx.key + '/ends', ctx.mob, left, art + 'cap.png', fx => {
                fx.drawGround(a.x, y, a.z, size, yaw + pi, 1)
                fx.drawGround(a.x + a.dx * a.length, y, a.z + a.dz * a.length, size, yaw, 1)
            })
        } else {
            RenderJSEffects.playWorld(ctx.key, ctx.mob, left, art + Math.round(a.angle) + '.png', fx => {
                fx.drawGround(a.x, y, a.z, size, yaw, 1)
                fx.drawGround(a.x, y + 0.015, a.z, size * Math.min(1, (fx.age + initial) / ctx.contact), yaw, 0.66)
            })
        }
    }
    function clear(ctx) {
        RenderJSEffects.stopWorld(ctx.key)
        RenderJSEffects.stopWorld(ctx.key + '/ends')
    }
    function spray(ctx) {
        let a = ctx.area, start = Math.atan2(a.dz, a.dx), span = a.angle * pi / 180
        let x = a.x + 3.45 * a.dx, z = a.z + 3.45 * a.dz
        let red = new Chip(particles.BLOCK, Blocks.NETHER_WART_BLOCK.defaultBlockState())
        RenderJSEffects.playWorld(ctx.key + '/blood', ctx.mob, 8, art + 'blood.png', fx => {
            let t = Math.min(1, fx.age / 8)
            for (let i = 0; i < 9; i++) {
                let theta = start + span * (i - 4) / 8
                let u = Math.cos(theta), v = Math.sin(theta)
                let reach = a.radius * (0.85 + 0.15 * t)
                fx.strip(x, a.y + 2.4, z, a.x + u * reach, a.y + 0.22, a.z + v * reach, -v * 0.85, 0.18, u * 0.85, 1 - t, 0, 0, 1, 1)
            }
        })
        for (let i = 0; i < 88; i++) {
            let theta = start + span * (Math.random() - 0.5), d = a.radius * Math.sqrt(Math.random())
            ctx.mob.level.addParticle(red, a.x + Math.cos(theta) * d, a.y + 0.3, a.z + Math.sin(theta) * d, 0, 0.38, 0)
        }
    }
    function dust(ctx) {
        let a = ctx.area, start = Math.atan2(a.dz, a.dx), level = ctx.mob.level
        if (a.angle == 360) global.groundWave(a.x, a.y, a.z, a.radius, { height: 0.58, ticks: 9 })
        for (let i = 0; i < 44; i++) {
            let theta = start + a.angle * pi / 180 * (Math.random() - 0.5)
            let u = Math.cos(theta), v = Math.sin(theta), r = a.radius * (0.55 + 0.42 * Math.random())
            let x = a.x + u * r, z = a.z + v * r
            let ground = level.getBlock(Math.floor(x), Math.floor(a.y - 0.1), Math.floor(z))
            level.addParticle(new Chip(particles.BLOCK, ground.getBlockState()), x, a.y + 0.1, z, 0.3 * u, 0.38, 0.3 * v)
            if (i % 3 == 0) level.addParticle(particles.CLOUD, x, a.y + 0.3, z, u * 0.21, 0.04, v * 0.21)
        }
    }
    function bind(name, warning, effect) {
        let action = event.create('kubejs:suture_' + name)
        if (warning) action.onStart(mark)
        action.onImpact(ctx => {
            if (warning) clear(ctx)
            if (effect) effect(ctx)
        }).onStop(ctx => {
            if (warning) clear(ctx)
            if (name === 'spray') RenderJSEffects.stopWorld(ctx.key + '/blood')
        })
    }
    bind('spray', false, spray)
    bind('sweep', false, dust)
    bind('slam', true, dust)
    bind('pounce', true, null)
})
