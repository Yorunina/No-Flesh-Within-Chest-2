// priority: 400
const SutureTrial = {
    id: 'kubejs:suture_theatre', name: 'entity.kubejs.suture_beast', color: 'RED',
    waves: [{ pad: 0, mobs: [{ entity: 'kubejs:suture_beast', count: 1, health: 1200, shell: 0 }] }]
}
HuntWatchTrial(SutureTrial)

BlockEvents.rightClicked('kubejs:suture_table', event => {
    let p = event.player
    if (event.hand != 'main_hand' || String(event.level.dimension) != ROGUE_HUNT_DIM || !IsLiveHunter(p)) return
    let pos = event.block.pos
    if (p.mainHandItem.isEmpty()) {
        p.tell(Text.translatable('hunt.kubejs.suture.brief'))
    } else if (!$HuntTrial.offer(p, SutureTrial.id, pos, Item.of('kubejs:hunt_seal'), Item.of('kubejs:needle_blank'),
        data => HuntOpenGate(SutureTrial, p, pos.east(8), data))) {
        p.tell(Text.translatable('hunt.kubejs.trial.failed', Text.translatable(SutureTrial.name), Text.translatable('item.kubejs.hunt_seal')))
    }
    event.cancel()
})

EntityEvents.spawned('kubejs:suture_beast', event => {
    event.entity.getAttribute('attributeslib:crit_chance').setBaseValue(0)
})

EntityJSEvents.addGoals('kubejs:suture_beast', event => {
    event.nearestAttackableTarget(1, Java.loadClass('net.minecraft.world.entity.player.Player'), 1, true, false, null)
})
EntityJSEvents.addGoalSelectors('kubejs:suture_beast', event => {
    event.actionGoal(2, 'kubejs:suture_surgery')
})

EntityJSEvents.actions(event => {
    function reach(ctx, max) {
        return ctx.distance <= max && Math.abs(ctx.target.y - ctx.mob.y) <= 2.5
    }
    function facing(ctx) {
        let yaw = ctx.mob.yaw * Math.acos(-1) / 180
        let x = ctx.target.x - ctx.mob.x, z = ctx.target.z - ctx.mob.z
        return (z * Math.cos(yaw) - x * Math.sin(yaw)) / Math.max(0.001, Math.sqrt(x * x + z * z))
    }
    function brace(ctx, clip, sound, pitch) {
        ctx.play(clip)
        ctx.mob.setMotion(0, 0, 0)
        ctx.lockTarget()
        ctx.mob.playSound(sound, 1.6, pitch)
    }
    event.create('kubejs:suture_spray').duration(42).cooldown(16)
        .canUse(ctx => ctx.distance > 5 && reach(ctx, 12))
        .onStart(ctx => brace(ctx, 'spray', 'minecraft:entity.hoglin.angry', 0.7))
        .strikeAt(24, ctx => ctx.attack().radius(12).angle(90).height(2.5).damage(7))
        .at(24, ctx => ctx.mob.playSound('minecraft:entity.generic.splash', 2, 0.55))
    event.create('kubejs:suture_sweep').duration(32).cooldown(14)
        .canUse(ctx => reach(ctx, 6) && facing(ctx) < -0.18)
        .onStart(ctx => {
            ctx.mob.setMotion(0, 0, 0)
            ctx.play('sweep')
            ctx.lockFacing()
            ctx.mob.playSound('minecraft:block.chain.break', 1.6, 0.6)
        })
        .strikeAt(16, ctx => ctx.attack().turn(180).radius(6).angle(160).height(2.5).damage(6).onHit(p => {
            p.knockback(0.65, ctx.mob.x - p.x, ctx.mob.z - p.z)
        }))
        .at(16, ctx => ctx.mob.playSound('minecraft:entity.player.attack.sweep', 2, 0.6))
    event.create('kubejs:suture_bite').duration(24).cooldown(10)
        .canUse(ctx => reach(ctx, 4.5) && facing(ctx) >= 0.70710678)
        .onStart(ctx => brace(ctx, 'bite', 'minecraft:entity.wolf.growl', 0.65))
        .strikeAt(10, ctx => ctx.attack().radius(4.5).angle(90).height(2.5).damage(4))
        .at(10, ctx => ctx.mob.playSound('minecraft:entity.fox.bite', 1.8, 0.6))
    event.create('kubejs:suture_slam').duration(56).cooldown(18)
        .canUse(ctx => reach(ctx, 6))
        .onStart(ctx => brace(ctx, 'slam', 'minecraft:entity.ravager.roar', 0.75))
        .strikeAt(36, ctx => ctx.attack().radius(7).height(2.5).damage(10))
        .at(36, ctx => ctx.mob.playSound('minecraft:entity.generic.explode', 1.6, 0.65))
    event.create('kubejs:suture_pounce').duration(46).cooldown(18)
        .canUse(ctx => ctx.distance >= 8 && reach(ctx, 12) && Math.abs(ctx.target.y - ctx.mob.y) <= 1.5)
        .onStart(ctx => brace(ctx, 'pounce', 'minecraft:entity.ravager.attack', 0.65))
        .dashAt(20, 10, 10, ctx => ctx.attack().burst(0.5).radius(2).height(2).damage(8))
        .at(20, ctx => ctx.mob.playSound('minecraft:entity.hoglin.attack', 2, 0.7))
    event.rotation('kubejs:suture_surgery').sync().add('kubejs:suture_spray').add('kubejs:suture_sweep').add('kubejs:suture_bite').add('kubejs:suture_slam').add('kubejs:suture_pounce')
        .select(ctx => {
            let a = ctx.available
            if (a.contains('kubejs:suture_bite') && !(ctx.memory.bites >= 2)) {
                ctx.memory.bites = (ctx.memory.bites || 0) + 1
                ctx.memory.last = 'kubejs:suture_bite'
                return 'kubejs:suture_bite'
            }
            ctx.memory.bites = 0
            if (a.contains('kubejs:suture_sweep')) return 'kubejs:suture_sweep'
            let dash = a.contains('kubejs:suture_pounce')
            let next = dash && (!a.contains('kubejs:suture_spray') || ctx.memory.last != 'kubejs:suture_pounce') ? 'kubejs:suture_pounce'
                : a.contains('kubejs:suture_spray') ? 'kubejs:suture_spray' : 'kubejs:suture_slam'
            ctx.memory.last = next
            return next
        })
        .move(ctx => {
            let mob = ctx.mob
            if (!ctx.cooling && mob.getNavigation().moveTo(ctx.target.x, ctx.target.y, ctx.target.z, 1.05)) {
                ctx.play('walk')
            } else {
                mob.getNavigation().stop()
                ctx.play('idle')
            }
        })
})
