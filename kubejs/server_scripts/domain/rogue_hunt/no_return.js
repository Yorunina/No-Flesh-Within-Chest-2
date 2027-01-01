function whaleDistance(x, z) {
    return Math.sqrt(x * x + z * z)
}

function whaleBed(level, x, z, fallback) {
    let bx = Math.floor(x), bz = Math.floor(z)
    let chunk = level.getChunk(Math.floor(bx / 16), Math.floor(bz / 16), 'full', false)
    return chunk ? chunk.getHeight('motion_blocking', bx & 15, bz & 15) + 1 : fallback
}

function callHuntWhale(level, x, z, player) {
    let data = level.persistentData
    let dock = 'huntWhale:' + x + ',' + z
    if (String(level.dimension) != 'kubejs:rogue_hunt' || data.contains(dock)) return false
    let cx = x + 0.5, cz = z + 0.5
    let dx = cx - player.x, dz = cz - player.z
    let dist = whaleDistance(dx, dz)
    let fx = dist > 0.1 ? dx / dist : 0, fz = dist > 0.1 ? dz / dist : 1
    let bx = cx + fx * 54 - fz * 20, bz = cz + fz * 54 + fx * 20
    let bed = whaleBed(level, bx, bz, -100)
    if (bed < -60) return false
    let m = level.createEntity('kubejs:no_return')
    let yaw = Math.atan2(bx - cx - fx * 6, cz + fz * 6 - bz) * 180 / Math.acos(-1)
    m.setPosition(bx, bed + 14, bz)
    m.persistentData.putDouble('homeX', cx + fx * 16)
    m.persistentData.putDouble('homeZ', cz + fz * 16)
    m.persistentData.putDouble('course', Math.atan2(-fz, -fx) + 0.92)
    m.persistentData.putDouble('heading', yaw)
    m.persistentData.putDouble('inX', cx + fx * 6)
    m.persistentData.putDouble('inZ', cz + fz * 6)
    m.persistentData.putBoolean('incoming', true)
    m.persistentData.putString('whaleDock', dock)
    m.setYaw(yaw)
    m.setPersistenceRequired()
    m.spawn()
    if (!level.getEntity(m.uuid)) return false
    data.putString(dock, String(m.uuid))
    return true
}

BlockEvents.rightClicked('kubejs:whaling_bell', event => {
    let level = event.level, block = event.block, player = event.player
    if (level.isClientSide() || player.isSpectator() || event.hand != 'main_hand') return
    let bell = block.getEntity()
    if (!bell) return
    let x = block.x, y = block.y, z = block.z
    let called = callHuntWhale(level, x, z, player)
    if (!called && bell.data.contains('ringStart') && level.time - bell.data.getLong('ringStart') < 70) return
    bell.data.putLong('ringStart', level.time)
    bell.setChanged()
    bell.sync()
    level.server.scheduleInTicks(5, () => {
        if (level.getBlock(x, y, z).getEntity() != bell) return
        level.server.runCommandSilent(`execute in ${level.dimension} positioned ${x + 0.5} ${y + 0.5} ${z + 0.5} run playsound minecraft:block.bell.use block @a[distance=..48] ~ ~ ~ 1 1`)
    })
    event.cancel()
})

EntityEvents.death('kubejs:no_return', event => {
    let m = event.entity
    let data = /** @type {Internal.ServerLevel} */ (/** @type {unknown} */ (m.level)).persistentData
    let dock = String(m.persistentData.getString('whaleDock'))
    if (!dock || String(data.getString(dock)) != String(m.uuid)) return
    data.remove(dock)
    m.block.popItem(Item.of(/** @type {Special.Item} */ ('kubejs:homeward_key')))
})

EntityEvents.hurt('kubejs:no_return', event => {
    let m = event.entity, p = event.source.actual
    if (!p || !p.isPlayer() || p.isCreative() || p.isSpectator() || event.damage <= 0) return
    let n = m.persistentData
    n.putString('provokedBy', String(p.uuid))
    n.putDouble('beforeHit', m.health)
})

function whaleSwim(m, n, fleeing) {
    let cx = n.getDouble('homeX'), cz = n.getDouble('homeZ')
    let phase = n.getDouble('course')
    let x = cx + 24 * Math.cos(phase), z = cz + 17 * Math.sin(phase)
    let incoming = n.getBoolean('incoming')
    if (incoming) {
        if (m.age == 22) m.playSound(/** @type {Special.SoundEvent} */ ('hunt_whale:whale.call'), 5, 1)
        let tx = n.getDouble('inX'), tz = n.getDouble('inZ')
        if (whaleDistance(tx - m.x, tz - m.z) > 5) {
            x = tx
            z = tz
        } else {
            n.remove('incoming')
            incoming = false
        }
    } else if (fleeing) {
        x = n.getDouble('escapeX')
        z = n.getDouble('escapeZ')
    } else if (whaleDistance(x - m.x, z - m.z) < 7) {
        n.putDouble('course', phase + 0.0075)
    }
    let dx = x - m.x, dz = z - m.z
    let yaw = n.getDouble('heading')
    let delta = Math.atan2(-dx, dz) * 180 / Math.acos(-1) - yaw
    let rate = fleeing ? 5.5 : 2.1
    yaw += Math.max(-rate, Math.min(rate, delta - 360 * Math.floor((delta + 180) / 360)))
    n.putDouble('heading', yaw)
    m.setYaw(yaw)
    m.setYBodyRot(yaw)
    m.setYHeadRot(yaw)
    let angle = yaw * Math.acos(-1) / 180
    let speed = (fleeing ? 0.49 : 0.17) * Math.max(0.15, Math.cos(delta * Math.acos(-1) / 180))
    if (incoming) speed *= 0.95 - 0.4 * Math.max(0, 1 - m.age / 70)
    if (fleeing) speed *= Math.min(1, whaleDistance(dx, dz) / 6)
    if (!n.contains('swimY') || m.age % 10 === 0) {
        let bed = whaleBed(m.level, m.x, m.z, n.getDouble('berthY'))
        n.putDouble('swimY', bed + (fleeing ? 12 : 8.5))
    }
    let h = n.getDouble('swimY') + 0.46 * Math.sin(m.age * 0.06283)
    if (incoming) h += 5.5 * Math.max(0, (whaleDistance(dx, dz) - 5) / 47)
    let rise = fleeing ? 0.4 : 0.21
    m.setMotion(-Math.sin(angle) * speed, Math.max(-rise, Math.min(rise, (h - m.y) * 0.16)), Math.cos(angle) * speed)
}

global.whaleTick = m => {
    m.fallDistance = 0
    let n = m.persistentData, level = m.level, now = level.time
    if (!n.contains('homeX')) {
        n.putDouble('homeX', m.x)
        n.putDouble('homeZ', m.z)
        n.putDouble('heading', -90)
    }
    let cx = n.getDouble('homeX'), cz = n.getDouble('homeZ')
    let until = n.getLong('fleeUntil')
    if (n.contains('provokedBy')) {
        if (m.health < n.getDouble('beforeHit')) {
            let p = level.getEntity(UUID.fromString(n.getString('provokedBy')))
            if (p && p.isAlive() && whaleDistance(p.x - cx, p.z - cz) <= 60) {
                if (until > now) n.putString('pursuer', String(p.uuid))
                else if (!m.getTarget()) {
                    n.remove('incoming')
                    n.putLong('fightStart', now)
                    m.setTarget(p)
                }
            }
        }
        n.remove('provokedBy')
    }
    if (until > 0 && now >= until) {
        n.remove('fleeUntil')
        if (n.contains('pursuer')) {
            let hunter = level.getEntity(UUID.fromString(n.getString('pursuer')))
            if (hunter) {
                n.putLong('fightStart', now)
                m.setTarget(hunter)
            }
            n.remove('pursuer')
        }
    }
    let target = m.getTarget()
    if (target && (!target.isAlive() || target.isCreative() || target.isSpectator() || target.level !== level || whaleDistance(target.x - cx, target.z - cz) > 60 || whaleDistance(m.x - cx, m.z - cz) > 48)) {
        m.setTarget(null)
        target = null
    }
    if (target && now - n.getLong('fightStart') >= 240 && m.health <= m.maxHealth * 0.4 && now >= n.getLong('restUntil') && now >= n.getLong('commitUntil')) {
        let a = Math.atan2(cz - target.z, cx - target.x)
        if (whaleDistance(cx - target.x, cz - target.z) < 3) a = Math.atan2(m.z - target.z, m.x - target.x)
        n.putDouble('escapeX', cx + Math.cos(a) * 33)
        n.putDouble('escapeZ', cz + Math.sin(a) * 33)
        n.putLong('restUntil', now + 1000)
        until = now + 120
        n.putLong('fleeUntil', until)
        m.setTarget(null)
        target = null
    }
    if (target || until > now) m.showBossBar('kubejs:no_return')
    else m.hideBossBar()
    if (!target) {
        if (until > now && until - now <= 80 && (until - now) % 10 === 0) m.heal(m.maxHealth / 24)
        whaleSwim(m, n, until > now)
    }
}

function harborDive(t, distance) {
    function ease(start, end) {
        const u = Math.max(0, Math.min(1, (t - start) / (end - start)))
        return u * u * (3 - 2 * u)
    }
    return {
        height: 7 + ease(0, 48) - 6.8 * ease(64, 79) + 5.8 * ease(165, 200),
        advance: Math.max(0, distance - 4.6) * ease(53, 79)
    }
}

function harborRange(ctx) {
    const x = ctx.target.x - ctx.mob.x
    const z = ctx.target.z - ctx.mob.z
    return Math.sqrt(x * x + z * z)
}

EntityJSEvents.addGoalSelectors('kubejs:no_return', event => {
    event.actionGoal(2, 'harbor:salvage')
})

EntityJSEvents.actions(event => {
    function deck(mob) {
        return mob.persistentData.getDouble('strikeY')
    }
    function ready(ctx, range) {
        return harborRange(ctx) <= range && Math.abs(ctx.mob.y - ctx.target.y - 7) < 1.1
    }
    function lock(ctx, name) {
        ctx.lockTarget()
        let n = ctx.mob.persistentData
        n.putDouble('strikeY', whaleBed(ctx.level, ctx.target.x, ctx.target.z, ctx.target.y))
        n.putDouble('heading', Math.atan2(ctx.mob.x - ctx.target.x, ctx.target.z - ctx.mob.z) * 180 / Math.acos(-1))
        n.putLong('commitUntil', ctx.level.time + (name === 'dive' ? 200 : name === 'spout' ? 116 : 130))
        ctx.payload.putDouble('deck', deck(ctx.mob))
        ctx.payload.putDouble('distance', harborRange(ctx))
        ctx.payload.putDouble('x', ctx.mob.x)
        ctx.payload.putDouble('z', ctx.mob.z)
        ctx.mob.setMotion(0, 0, 0)
    }
    function stop(ctx) {
        ctx.mob.setMotion(0, 0, 0)
        ctx.mob.persistentData.remove('commitUntil')
    }
    event.create('harbor:dive').duration(200).cooldown(38)
        .canUse(ctx => ready(ctx, 12))
        .onStart(ctx => lock(ctx, 'dive'))

        .strikeAt(80, ctx => ctx.attack().forward(ctx.payload.getDouble('distance')).height(10).radius(10).damage(18)
            .filter(player => Math.abs(player.y - deck(ctx.mob)) <= 2.5 && ctx.mob.y - deck(ctx.mob) < 2))
        .onTick(ctx => {
            const mob = ctx.mob
            const p = ctx.payload
            if (ctx.tick == 46) mob.playSound(/** @type {Special.SoundEvent} */ ('hunt_whale:whale.inhale'), 2, 1)
            if (ctx.tick == 80) mob.playSound(/** @type {Special.SoundEvent} */ ('hunt_whale:whale.slam'), 2.375, 1)
            const path = harborDive(ctx.tick, p.getDouble('distance'))
            const dx = p.getDouble('x') + ctx.shape.dx * path.advance - mob.x
            const dz = p.getDouble('z') + ctx.shape.dz * path.advance - mob.z
            const dy = deck(mob) + path.height - mob.y
            const scale = Math.max(1, Math.sqrt(dx * dx + dy * dy + dz * dz) / 1.1)
            mob.setMotion(dx / scale, dy / scale, dz / scale)
        })
        .onStop(stop)
    event.create('harbor:spout').duration(116).cooldown(40)
        .canUse(ctx => ready(ctx, 30))
        .onStart(ctx => lock(ctx, 'spout'))
        .strikeAt(70, ctx => ctx.attack().forward(ctx.payload.getDouble('distance')).height(11).radius(5.5).damage(14)
            .filter(player => player.y >= deck(ctx.mob) - 1 && player.y <= deck(ctx.mob) + 16))
        .onStop(stop)
    event.create('harbor:breach').duration(130).cooldown(42)
        .canUse(ctx => ready(ctx, 40))
        .onStart(ctx => {
            lock(ctx, 'breach')
            let p = ctx.payload, d = p.getDouble('distance')
            let dx = d > 0.01 ? (ctx.target.x - ctx.mob.x) / d : 0
            let dz = d > 0.01 ? (ctx.target.z - ctx.mob.z) / d : 1
            p.putDouble('spacing', 8)
            p.putDouble('width', 4.25)
            for (let i = -1; i <= 1; i++) {
                let x = ctx.target.x - dz * i * 8, z = ctx.target.z + dx * i * 8
                p.putDouble('bed' + i, whaleBed(ctx.level, x, z, ctx.target.y))
            }
        })
        .strikeAt(84, ctx => ctx.attack().forward(ctx.payload.getDouble('distance')).height(16).radius(12.25).damage(16)
            .filter(player => {
                let a = ctx.shape, p = ctx.payload, r = p.getDouble('width')
                for (let i = -1; i <= 1; i++) {
                    let side = i * p.getDouble('spacing')
                    let x = player.x - a.x + a.dz * side, z = player.z - a.z - a.dx * side
                    let h = player.y - p.getDouble('bed' + i)
                    if (x*x + z*z <= r*r && h >= -1 && h <= 16) return true
                }
                return false
            }))
        .onStop(stop)
    event.rotation('harbor:salvage').sync().add('harbor:dive').add('harbor:spout').add('harbor:breach')
        .select(ctx => {
            let last = ctx.memory.last
            let choices = ctx.available
            let id = null
            if (last === 'harbor:dive' && choices.contains('harbor:spout')) id = 'harbor:spout'
            else if (last === 'harbor:spout' && choices.contains('harbor:breach')) id = 'harbor:breach'
            else if (choices.contains('harbor:dive')) id = 'harbor:dive'
            else if (last === 'harbor:breach' && harborRange(ctx) <= 20) return null
            else if (choices.contains('harbor:breach') && last !== 'harbor:breach') id = 'harbor:breach'
            else if (choices.contains('harbor:spout')) id = 'harbor:spout'
            if (id) ctx.memory.last = id
            return id
        })
        .move(ctx => {
            let m = ctx.mob, d = harborRange(ctx)
            ctx.lockTarget()
            let v = Math.max(-0.1, Math.min(0.23, (d - 9) * 0.06)) / Math.max(d, 0.01)
            let rise = Math.max(-0.23, Math.min(0.23, ctx.target.y + 7 - m.y))
            m.setMotion((ctx.target.x - m.x) * v, rise, (ctx.target.z - m.z) * v)
        })
})
