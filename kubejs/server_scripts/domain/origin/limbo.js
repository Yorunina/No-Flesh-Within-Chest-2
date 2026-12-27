const LimboTone = new $OriginRL('kubejs:limbo_tone')

function SyncLimboTone(player) {
    const powers = $OriginPowers.get(player).orElse(null)
    if (!powers) return
    const inside = String(player.level.dimension) == 'infinity:limbo'
    if (powers.hasPower(LimboTone, LimboTone) == inside) return
    if (inside) powers.addPower(LimboTone, LimboTone)
    else powers.removePower(LimboTone, LimboTone)
    powers.sync()
}

PlayerEvents.loggedIn(event => SyncLimboTone(event.player))
PlayerEvents.respawned(event => SyncLimboTone(event.player))
NativeEvents.onEvent($EventPriority.NORMAL, false, $HuntDimensionEvent, event => {
    if (String(event.getFrom().location()) == 'infinity:limbo' || String(event.getTo().location()) == 'infinity:limbo') {
        SyncLimboTone(event.entity)
    }
})
