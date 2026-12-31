RenderJSEvents.AddWorldRender(event => {
    let axis = Java.loadClass('com.mojang.math.Axis')
    let active = []
    let air = id => id === 'minecraft:air' || id === 'minecraft:cave_air' || id === 'minecraft:void_air'

    global.groundWave = (x, y, z, radius, options) => {
        let level = Client.level
        if (!level || ![x, y, z, radius].every(v => isFinite(v)) || radius <= 0) return 0
        let config = options || {}
        let reach = Math.min(radius, 9)
        let height = Math.max(0.1, Math.min(1.25, config.height || 0.92))
        let ticks = Math.max(2, Math.min(24, config.ticks || 8))
        let deck = Math.floor(y + 0.01)
        let tiles = []
        for (let bx = Math.floor(x - reach); bx <= Math.floor(x + reach); bx++) {
            for (let bz = Math.floor(z - reach); bz <= Math.floor(z + reach); bz++) {
                let dx = bx + 0.5 - x
                let dz = bz + 0.5 - z
                let distance = Math.sqrt(dx * dx + dz * dz)
                if (distance > reach) continue
                let ground = level.getBlock(bx, deck - 1, bz)
                let id = String(ground.id)
                if (air(id) || id === 'minecraft:lava' || id === 'minecraft:water' || id === 'minecraft:barrier' || ground.getEntity() != null) continue
                let above = level.getBlock(bx, deck, bz)
                if (!air(String(above.id))) continue
                let light = RenderJSWorldRender.getPackedLight(above.getBlockLight(), above.getSkyLight())
                let f = distance / reach
                let seed = Math.sin(73 * bx + 171 * bz)
                let k = 1 / Math.max(distance, 0.5)
                tiles.push({ x: bx + 0.5, z: bz + 0.5, state: ground.getBlockState(), light: light,
                    nx: dx * k, nz: dz * k, delay: ticks * f * (0.69 + 0.31 * f),
                    rise: height * (1 - 0.32 * f) * (0.93 + seed * 0.1) })
            }
        }
        if (!tiles.length) return 0
        if (active.length >= 6) active.shift()
        active.push({ level: level, start: level.time, end: ticks + 7, deck: deck, tiles: tiles })
        return tiles.length
    }

    event.addWorldRender(ctx => {
        if (!active.length) return
        let level = Client.level
        let eye = ctx.camera.getPosition()
        let cx = eye.x(), cy = eye.y(), cz = eye.z()
        let pose = ctx.poseStack
        for (let index = active.length - 1; index >= 0; index--) {
            let wave = active[index]
            let age = level ? level.time - wave.start + ctx.partialTick : -1
            if (level !== wave.level || age < 0 || age >= wave.end) {
                active.splice(index, 1)
                continue
            }
            for (let i = 0; i < wave.tiles.length; i++) {
                let tile = wave.tiles[i]
                let t = age - tile.delay
                if (t <= 0 || t >= 7) continue
                let phase = t < 1.8 ? t / 1.8 : (7 - t) / 5.2
                let h = tile.rise * phase * (2 - phase)
                let tilt = h * (t < 2 ? 19 : 19 - (t - 2) * 6)
                pose.pushPose()
                try {
                    pose.translate(tile.x - cx, wave.deck - cy + h, tile.z - cz)
                    pose.mulPose(axis.XP.rotationDegrees(tilt * tile.nz))
                    pose.mulPose(axis.ZP.rotationDegrees(-tilt * tile.nx))
                    pose.translate(-0.5, -1, -0.5)
                    RenderJSWorldRender.renderBlock2(pose, tile.state, tile.light, null)
                } finally {
                    pose.popPose()
                }
            }
        }
    })
})
