RenderJSEvents.bossBar(event => {
    event.create('kubejs:no_return')
        .frame('kubejs:textures/gui/boss/whale_frame.png')
        .fill('kubejs:textures/gui/boss/whale_fill.png')
        .size(246, 30)
        .progressArea(29, 16, 188, 6)
        .showName(false)
})

EntityJSEvents.clientActions(event => {
    const particles = Java.loadClass('net.minecraft.core.particles.ParticleTypes')
    const Chip = Java.loadClass('net.minecraft.core.particles.BlockParticleOption')
    const turn = 2 * Math.acos(-1)

    function disturb(ctx, impact) {
        if (!ctx.area || (!impact && ctx.tick >= ctx.contact)) return
        const level = ctx.mob.level
        const area = ctx.area
        const y = ctx.payload.getDouble('deck')
        const pressure = ctx.tick / ctx.contact
        const count = impact ? 14 : (pressure < 0.6 ? 18 : 24)
        if (impact) {
            global.whitecap(ctx.key, ctx.mob, area.x, y, area.z, area.radius)
            global.groundWave(area.x, y, area.z, area.radius, { height: 0.78, ticks: 10 })
        }
        for (let i = 0; i < count; i++) {
            const angle = turn * (i + Math.random() * 0.48) / count + ctx.tick * 0.17
            const dx = Math.cos(angle)
            const dz = Math.sin(angle)
            const r = area.radius * (impact ? 0.24 + Math.random() * 0.68 : 0.95 + Math.random() * 0.05)
            const x = area.x + dx * r
            const z = area.z + dz * r
            const ground = level.getBlock(Math.floor(x), Math.floor(y - 0.1), Math.floor(z))
            if (ground.id === 'minecraft:air' || ground.id === 'minecraft:water') continue
            const chip = new Chip(particles.BLOCK, ground.getBlockState())
            if (impact) {
                const push = 0.22 + Math.random() * 0.35
                level.addParticle(chip, x, y + 0.12, z, dx * push, 0.35 + Math.random() * 0.45, dz * push)
                level.addParticle(chip, x, y + 0.09, z, dx * push, 0.16, dz * push)
                if (i % 2 === 0) level.addParticle(particles.CLOUD, x, y + 0.1, z, dx * 0.22, 0.02, dz * 0.22)
            } else {
                level.addParticle(chip, x, y + 0.08, z, -dx * 0.04, 0.07 + pressure * 0.19, -dz * 0.04)
                if (i % 4 === 0) {
                    const pull = 0.035 + pressure * 0.075
                    level.addParticle(particles.CLOUD, x, y + 0.08, z, -dx * pull, 0.002, -dz * pull)
                } else if (i % 2 === 0) {
                    level.addParticle(particles.SMOKE, x, y + 0.09, z, -dx * 0.04, 0.006, -dz * 0.04)
                }
            }
        }
    }

    function warning(ctx, steam) {
        const area = ctx.area
        const initial = ctx.tick
        const remaining = ctx.contact - initial
        if (!area || remaining <= 0) return
        const y = ctx.payload.getDouble('deck')
        const art = steam ? 'mist' : 'undertide'
        RenderJSEffects.playWorld(ctx.key, ctx.mob, remaining, 'kubejs:textures/fx/' + art + '.png', fx => {
            let t = Math.min(1, (initial + fx.age) / ctx.contact)
            let size = area.radius * 256 / 123
            fx.drawGround(area.x, y + 0.045, area.z, size, 0, 0.88 + 0.12 * t)
            fx.drawGround(area.x, y + 0.06, area.z, size * (1 - t), 0.45 * t, 0.83)
            if (!steam) fx.drawGround(area.x, y + 0.052, area.z, size, -0.24 * t, 0.62)
        })
    }
    function vapor(ctx) {
        if (!ctx.area || ctx.tick >= ctx.contact) return
        const a = ctx.area
        const y = ctx.payload.getDouble('deck')
        const t = ctx.tick / ctx.contact
        for (let i = 0; i < (ctx.row ? 14 : 30); i++) {
            const angle = i * 2.4 + ctx.tick * 0.35
            const radius = a.radius * (i % 2 ? 0.95 : Math.sqrt(Math.random()) * 0.84)
            const x = a.x + radius * Math.cos(angle), z = a.z + radius * Math.sin(angle)
            ctx.mob.level.addParticle(particles.CLOUD, x, y + 0.09, z, 0, 0.012 + t * t * 0.092, 0)
        }
    }
    function erupt(ctx) {
        RenderJSEffects.stopWorld(ctx.key)
        if (!ctx.area) return
        const a = ctx.area
        const y = ctx.payload.getDouble('deck')
        global.whitecap(ctx.key, ctx.mob, a.x, y, a.z, a.radius)
        RenderJSEffects.playWorld('jet:' + ctx.key, ctx.mob, 31, 'kubejs:textures/fx/blowhole.png', fx => {
            let t = Math.min(1, fx.age / 31)
            let rise = 1 - Math.pow(1 - Math.min(1, t * 3.2), 2)
            let fall = Math.pow(Math.max(0, (t - 0.38) / 0.62), 2)
            let height = 16 * rise * (1 - fall)
            for (let layer = 0; layer < 3; layer++) {
                let count = layer === 0 ? 20 : 16
                let half = turn / count / 2
                let radius = a.radius * (layer === 0 ? 0.65 : layer === 1 ? 0.81 : 0.69) * (1 - 0.42 * fall)
                for (let i = 0; i < count; i++) {
                    let angle = (2 * i + 1) * half + layer * 0.24
                    let dx = Math.cos(angle), dz = Math.sin(angle)
                    let w = radius * Math.tan(half) * (layer === 0 ? 1.08 : layer === 1 ? 0.66 : 0.85)
                    let surge = Math.sin(i * 2.41 + t * 5)
                    let top = height * (layer === 0 ? 0.94 + 0.06 * surge : layer === 1 ? 0.52 + 0.25 * surge : 0.18 + 0.09 * surge)
                    let spread = radius * (layer === 0 ? 0.91 + 0.14 * surge + 0.25 * rise : layer === 1 ? 1 + 0.4 * rise + 0.35 * fall : 1.6 + 0.32 * rise)
                    fx.strip(a.x + dx * spread, y + top, a.z + dz * spread,
                        a.x + dx * radius, y, a.z + dz * radius, -dz * w, 0, dx * w,
                        (1 - fall) * (layer === 0 ? 1 : layer === 1 ? 0.75 : 0.59), (i % 4) / 4, 0, (i % 4 + 1) / 4, 1)
                }
            }
        })
        for (let i = 0; i < (ctx.row ? 26 : 56); i++) {
            let r = a.radius * (0.57 + 0.4 * Math.random())
            let dx = Math.cos(i * 2.4), dz = Math.sin(i * 2.4)
            ctx.mob.level.addParticle(particles.CLOUD, a.x + dx * r, y + 0.2, a.z + dz * r, dx * 0.16, 0.12 + Math.random() * 0.28, dz * 0.16)
        }
    }
    const dive = event.create('harbor:dive')
        .onStart(ctx => { warning(ctx, false); disturb(ctx, false) })
        .onImpact(ctx => { RenderJSEffects.stopWorld(ctx.key); disturb(ctx, true) })
        .onStop(ctx => RenderJSEffects.stopWorld(ctx.key))
    for (let tick of [10, 20, 30, 39, 47, 54, 60, 65, 69, 73, 76, 78]) {
        dive.at(tick, ctx => disturb(ctx, false))
    }
    const spout = event.create('harbor:spout')
        .onStart(ctx => { warning(ctx, true); vapor(ctx) })
        .onImpact(ctx => erupt(ctx))
        .onStop(ctx => { RenderJSEffects.stopWorld(ctx.key); RenderJSEffects.stopWorld('jet:' + ctx.key) })
    for (let tick = 5; tick < 70; tick += 5) spout.at(tick, ctx => vapor(ctx))

    function row(ctx, show) {
        let a = ctx.area
        if (!a) return
        let p = ctx.payload
        for (let i = -1; i <= 1; i++) {
            let shift = p.getDouble('spacing') * i
            let y = p.getDouble('bed' + i)
            let spot = {x: a.x - shift * a.dz, z: a.z + shift * a.dx, radius: p.getDouble('width')}
            show({area: spot, mob: ctx.mob, key: ctx.key + '/' + i, tick: ctx.tick, contact: ctx.contact,
                row: true, payload: {getDouble: name => y}})
        }
    }
    const breach = event.create('harbor:breach')
        .onStart(ctx => row(ctx, jet => { warning(jet, true); vapor(jet) }))
        .onImpact(ctx => row(ctx, erupt))
        .onStop(ctx => row(ctx, jet => {
            RenderJSEffects.stopWorld(jet.key)
            RenderJSEffects.stopWorld('jet:' + jet.key)
        }))
    for (let tick = 6; tick < 84; tick += 6) breach.at(tick, ctx => row(ctx, vapor))
})
