// priority: 500
/**
 * @param {Internal.List<any>} text
 * @param {Internal.ItemStack} stack
 */
function HuntRoundTooltip(text, stack) {
    const tide = stack.getTagElement('HuntTide')
    if (!tide || !tide.contains('mode')) return [Text.translatable('hunt.kubejs.tip.equip').gray()]
    const mode = String(tide.getString('mode'))
    const lines = [Text.translatable('hunt.kubejs.mode.' + mode).gold()]
    const site = String(tide.getString('site'))
    if (site) {
        let key = site == 'dock' ? 'hunt.kubejs.tip.dock' : 'hunt.kubejs.tip.near'
        lines.push(Text.translatable(key, Text.translatable('hunt.kubejs.trial.' + site)).gray())
    }
    for (let i = 0; i < 3; i++) {
        let key = String(tide.getString('slot' + i))
        let name = key.startsWith('bag_') ? 'item.kubejs.' + key.slice(4) + '_organ_bag' : 'hunt.kubejs.reward.' + key
        let reward = Text.translatable(name)
        if (mode == 'bags' && i == 2) reward = Text.translatable('hunt.kubejs.tip.double', reward)
        lines.push(Text.translatable('hunt.kubejs.tip.reward', String(25 + i * 50), reward).gray())
    }
    lines.push(Text.translatable('hunt.kubejs.focus.' + tide.getString('focus')).gold())
    return lines
}

for (let id of ['basic', 'headhunter', 'anatomist', 'challenger']) {
    ApplyMultiStateTooltip(new MultiStateTooltip('kubejs:' + id + '_necklace')
        .addDefault(Text.translatable('hunt.kubejs.tip.tide').gray())
        .addDefault(Text.translatable('hunt.kubejs.tip.' + id).gray())
        .addShift(HuntRoundTooltip))
}
for (let id of ['swarm_specimen', 'heavy_specimen']) {
    ApplyMultiStateTooltip(new MultiStateTooltip('kubejs:' + id)
        .addDefault(Text.translatable('hunt.kubejs.tip.' + id).gray()))
}
