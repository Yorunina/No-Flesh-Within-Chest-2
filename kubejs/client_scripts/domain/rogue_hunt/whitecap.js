global.whitecap = (key, owner, x, y, z, radius) => {
    if (!(radius > 0)) return
    let pieces = 40
    let step = 2 * Math.acos(-1) / pieces
    let height = Math.min(0.94, 0.24 * radius + 0.18)
    let ticks = 13
    RenderJSEffects.playWorld('whitecap:' + key, owner, ticks, 'kubejs:textures/fx/whitecap.png', fx => {
        let age = fx.age
        let t = Math.min(1, age / ticks)
        let size = radius * (0.15 + 0.91 * (1 - (1 - t) * (1 - t)))
        let fade = Math.min(1, (1 - t) * 2.4)
        let lift = height * (0.59 + 0.41 * Math.sin(3.14 * t))
        let edge = y + 0.14 + 0.32 * Math.sin(3.14 * t)
        for (let i = 0; i < pieces; i++) {
            let a = i * step + 0.12 * t
            let b = a + step
            let dx = Math.cos(a), dz = Math.sin(a), ex = Math.cos(b), ez = Math.sin(b)
            let nx = (dx + ex) / 2, nz = (dz + ez) / 2
            let v0 = i / pieces, v1 = (i + 1) / pieces
            let lean = Math.min(0.24, size * 0.12)
            let mid = size - lean
            let base = edge + lift * 0.5
            fx.strip(x + dx * mid, base, z + dz * mid, x + ex * mid, base, z + ez * mid,
                -nx * lean, lift * 0.5, -nz * lean, fade * 0.97, 0, v0, 0.5, v1)
            let trail = size * 0.83
            fx.strip(x + dx * trail, base + 0.2, z + dz * trail, x + ex * trail, base + 0.2, z + ez * trail,
                -nx * lean, lift * 0.22, -nz * lean, fade * 0.82, 0.5, v0, 1, v1)
        }
    })
}
