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

for (let kind of ['undead', 'nether', 'brood', 'pillager', 'vindicator', 'occult', 'wilden', 'construct']) {
    let id = kind + '_hunt_incense'
    let key = 'tooltips.kubejs.' + id
    let tip = new MultiStateTooltip('kubejs:' + id)
        .addDefault(Text.translatable(key + '.default.1').gray())
        .addDefault(HuntIncenseArea)
        .setShiftDescription(Text.translatable('hunt.kubejs.incense.shift'))
        .setShiftHoldingDescription(Text.translatable('hunt.kubejs.incense.hunt'))
        .addShift(Text.translatable(key + '.shift.1'))
        .addShift(Text.translatable(key + '.shift.2'))
        .addShift(Text.translatable('hunt.kubejs.incense.shore'))
        .addShift(Text.translatable('hunt.kubejs.incense.outer'))
        .setAltDescription(Text.translatable('hunt.kubejs.incense.alt'))
        .setAltHoldingDescription(Text.translatable('hunt.kubejs.incense.specimens'))
        .addAlt(Text.translatable('hunt.kubejs.incense.spawn'))
        .addAlt(Text.translatable('hunt.kubejs.incense.swarm'))
        .addAlt(Text.translatable('hunt.kubejs.incense.heavy'))
        .addAlt(Text.translatable('hunt.kubejs.incense.scale'))
        .addAlt(Text.translatable('hunt.kubejs.incense.press'))

    if (['undead', 'pillager', 'wilden'].includes(kind)) {
        tip.addShift(Text.translatable('hunt.kubejs.tip.wreck_wave'))
    }
    ApplyMultiStateTooltip(tip)
}
