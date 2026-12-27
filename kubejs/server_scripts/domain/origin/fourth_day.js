const FourthDayLayer = new $OriginRL('origins:origin')
const FourthDayTrigger = new $OriginRL('kubejs:fourth_day')
const FourthDayPower = new $OriginRL('kubejs:reborn_expand')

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
    const container = $OriginContainer.get(player).orElse(null)
    const layers = $OriginAPI.getLayersRegistry(event.server)
    const layer = layers.get(FourthDayLayer)
    if (!container || !layer || !layer.enabled() || !container.hasOrigin(layer)) return
    const current = String(container.getOrigin(layer).location())
    const retry = current === 'kubejs:reborn'
    if (!retry && current !== 'kubejs:buried') return
    const cc = player.getChestCavityInstance()
    if (String(cc.inventoryType) !== 'kubejs:dead_undead' || cc.inventory.getContainerSize() !== 15) return

    const origins = $OriginAPI.getOriginsRegistry(event.server)
    const buried = origins.get(new $OriginRL('kubejs:buried'))
    if (!buried) return
    const upgrade = buried.findUpgrade(FourthDayTrigger).orElse(null)
    if (!upgrade || !upgrade.origin().isBound()) return
    const target = upgrade.origin().unwrapKey().orElse(null)
    if (!target || String(target.location()) !== 'kubejs:reborn') return
    const reborn = origins.get(target.location())
    if (!reborn) return
    const binding = reborn.getValidPowers().filter(p => p.isBound() && p.unwrapKey().get().location().equals(FourthDayPower)).findFirst()
    if (!binding.isPresent() || !$CavityInit.canMigrate(player, FourthDayPower)) return
    const config = binding.get().value().getConfiguration()
    if (config.mode() !== 'expand' || String(config.inventoryType()) !== 'kubejs:reborn_undead') return
    const slots = config.slotMap().orElse(null)
    const originals = []
    for (let i = 0; i < cc.inventory.getContainerSize(); i++) originals.push(cc.inventory.getItem(i).copy())

    if (retry) {
        if (!$CavityInit.retryExpansion(player, FourthDayPower)) return
    } else if (player.isAdvancementDone(FourthDayTrigger)) {
        container.setOrigin(layers.getResourceKey(layer).get(), target)
    } else {
        player.unlockAdvancement(FourthDayTrigger)
    }
    if (!container.getOrigin(layer).equals(target) || !config.inventoryType().equals(cc.inventoryType) || cc.inventory.getContainerSize() !== 19) return
    for (let i = 0; i < originals.length; i++) {
        if (!$ItemStack.matches(originals[i], cc.inventory.getItem(slots ? slots.get(i) : i))) return
    }
    event.item.shrink(1)
    event.level.playSound(null, player.x, player.y, player.z, 'minecraft:entity.warden.heartbeat', player.getSoundSource(), 1, 1)
    event.level.sendParticles($ParticleTypes.SOUL, player.x, player.y + 1, player.z, 6, 0.3, 0.5, 0.3, 0.02)
})
