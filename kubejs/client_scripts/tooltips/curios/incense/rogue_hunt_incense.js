// priority: 500
function HuntIncenseArea() {
    const player = Client.player
    if (!player || String(player.level.dimension) != 'kubejs:rogue_hunt') return []

    const distance = Math.sqrt(player.x * player.x + player.z * player.z)
    if (distance < 64) return [Text.translatable('hunt.kubejs.incense.area.safe')]
    if (distance < 160) return [Text.translatable('hunt.kubejs.incense.area.shore')]
    const rank = 1 + Math.floor((distance - 160) / 64)
    return [Text.translatable('hunt.kubejs.incense.area.outer', String(rank))]
}

for (let incense of [
    { kind: 'undead', interval: 30, rows: 1, wreck: true },
    { kind: 'nether', interval: 45, rows: 2 },
    { kind: 'brood', interval: 18, rows: 2 },
    { kind: 'pillager', interval: 22, rows: 2, wreck: true },
    { kind: 'vindicator', interval: 35, rows: 2 },
    { kind: 'occult', interval: 40, rows: 4 },
    { kind: 'wilden', interval: 25, rows: 2, wreck: true },
    { kind: 'construct', interval: 50, rows: 1 }
]) {
    let id = incense.kind + '_hunt_incense'
    let key = 'tooltips.kubejs.' + id
    let tip = new MultiStateTooltip('kubejs:' + id)
        .addDefault(Text.translatable(key + '.default.1').gray())
        .addDefault(HuntIncenseArea)
        .setShiftDescription(Text.translatable('tooltips.kubejs.incense.shift.1'))
        .setShiftHoldingDescription(Text.translatable('tooltips.kubejs.incense.shift_holding.1'))
        .addShift(Text.translatable('hunt.kubejs.incense.hunt', String(incense.interval)))
        .setAltDescription(Text.translatable('hunt.kubejs.incense.alt'))
        .setAltHoldingDescription(Text.translatable('hunt.kubejs.incense.specimens'))
        .addAlt(Text.translatable('hunt.kubejs.incense.spawn'))
        .addAlt(Text.translatable('hunt.kubejs.incense.origin'))
        .addAlt(Text.translatable('hunt.kubejs.incense.swarm'))
        .addAlt(Text.translatable('hunt.kubejs.incense.chain'))
        .addAlt(Text.translatable('hunt.kubejs.incense.heavy'))
        .addAlt(Text.translatable('hunt.kubejs.incense.scale'))
        .addAlt(Text.translatable('hunt.kubejs.incense.press'))

    for (let i = 1; i <= incense.rows; i++) {
        tip.addShift(Text.translatable(key + '.prey.' + i))
    }
    tip.addShift(Text.translatable(key + '.growth'))
        .addShift(Text.translatable('hunt.kubejs.incense.range'))
        .addShift(Text.translatable('hunt.kubejs.incense.shore'))
        .addShift(Text.translatable('hunt.kubejs.incense.outer'))
    if (incense.wreck) tip.addShift(Text.translatable('hunt.kubejs.tip.wreck_wave'))
    ApplyMultiStateTooltip(tip)
}
