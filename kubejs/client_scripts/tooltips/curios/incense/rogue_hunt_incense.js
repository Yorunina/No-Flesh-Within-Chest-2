// priority: 500
const HuntIncenseDrops = /** @type {typeof global & {HuntPressDrops: Record<string, {crystal: number, material?: string, chance?: number}>}} */ (global)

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
    { kind: 'undead', interval: 30, prey: 2, growth: 4, wreck: true },
    { kind: 'nether', interval: 45, prey: 4, growth: 3 },
    { kind: 'brood', interval: 18, prey: 3, growth: 3 },
    { kind: 'pillager', interval: 22, prey: 4, growth: 2, wreck: true },
    { kind: 'vindicator', interval: 35, prey: 4, growth: 3 },
    { kind: 'occult', interval: 40, prey: 7, growth: 2 },
    { kind: 'wilden', interval: 25, prey: 3, growth: 2, wreck: true },
    { kind: 'construct', interval: 50, prey: 2, growth: 2 }
]) {
    let id = incense.kind + '_hunt_incense'
    let key = 'tooltips.kubejs.' + id
    let tip = new MultiStateTooltip('kubejs:' + id)
        .addDefault(Text.translatable(key + '.default.1').gray())
        .addDefault(HuntIncenseArea)
        .setShiftDescription(Text.translatable('hunt.kubejs.incense.shift'))
        .setShiftHoldingDescription(Text.translatable('hunt.kubejs.incense.shift_holding'))
        .addShift(Text.translatable('hunt.kubejs.incense.hunt', String(incense.interval)))
        .setAltDescription(Text.translatable('hunt.kubejs.incense.alt'))
        .setAltHoldingDescription(Text.translatable('hunt.kubejs.incense.alt_holding'))
        .addAlt(Text.translatable('hunt.kubejs.incense.range'))
        .addAlt(Text.translatable('hunt.kubejs.incense.shore'))
        .addAlt(Text.translatable('hunt.kubejs.incense.outer'))
        .setCtrlDescription(Text.translatable('hunt.kubejs.incense.ctrl'))
        .setCtrlHoldingDescription(Text.translatable('hunt.kubejs.incense.ctrl_holding'))
        .addCtrl(Text.translatable('hunt.kubejs.incense.rank'))
        .addCtrl(Text.translatable('hunt.kubejs.incense.growth'))

    for (let i = 1; i <= incense.prey; i++) {
        tip.addShift(Text.translatable(key + '.prey.' + i))
    }
    for (let i = 1; i <= incense.growth; i++) {
        tip.addCtrl(Text.translatable(key + '.growth.' + i))
    }
    if (incense.wreck) tip.addAlt(Text.translatable('hunt.kubejs.tip.wreck_wave'))
    let drop = HuntIncenseDrops.HuntPressDrops['kubejs:' + id]
    tip.addAlt(Text.translatable('hunt_press.tough.area'))
    tip.addAlt(Text.translatable('hunt_press.tough.crystal', drop.crystal + '%'))
    if (drop.material) tip.addAlt(Text.translatable('hunt_press.tough.material', Text.translatable('item.kubejs.' + drop.material), drop.chance + '%'))
    ApplyMultiStateTooltip(tip)
}
