const FourthDayLayer = new $OriginRL('origins:origin')
const FourthDayTrigger = new $OriginRL('kubejs:fourth_day')
const FourthDaySource = new $OriginRL('kubejs:buried')

LootJS.modifiers(event => {
    event.addLootTableModifier('kubejs:chests/sealed_tomb')
        .apply(ctx => {
            if (String(ctx.level.dimension) !== 'infinity:limbo' || ctx.level.getBlock(ctx.blockPos).id !== 'lootr:lootr_chest') return
            const layer = $OriginAPI.getLayersRegistry(ctx.server).get(FourthDayLayer)
            if (layer && layer.enabled()) ctx.addLoot(LootEntry.of('kubejs:fourth_day_call'))
        })
})

ItemEvents.rightClicked('kubejs:fourth_day_call', event => {
    if (event.level.isClientSide()) return
    const player = event.player
    if (!$CavityInit.tryUpgradeExpansion(player, FourthDayLayer, FourthDaySource, FourthDayTrigger)) return
    event.item.shrink(1)
    event.level.playSound(null, player.x, player.y, player.z, 'minecraft:entity.warden.heartbeat', player.getSoundSource(), 1, 1)
    event.level.sendParticles($ParticleTypes.SOUL, player.x, player.y + 1, player.z, 6, 0.3, 0.5, 0.3, 0.02)
})
