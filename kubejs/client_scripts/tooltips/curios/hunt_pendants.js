// priority: 500
/**
 * @param {string} route
 * @param {string} focus
 * @param {number} index
 */
function HuntCrestName(route, focus, index) {
    if (route == 'basic') return 'hunt.kubejs.reward.' + ['coins', 'bread', 'iron'][index]
    if (route == 'challenger') return 'hunt.kubejs.trial.' + focus + ['_start', '', '_end'][index]
    if (index == 2) return 'hunt.kubejs.focus.' + focus
    if (route == 'anatomist') return 'hunt.kubejs.tip.tumor'
    return index == 0 ? 'hunt.kubejs.tip.prey' : 'hunt.kubejs.tip.guard'
}

/**
 * @param {Internal.List<any>} text
 * @param {Internal.ItemStack} stack
 */
function HuntRoundTooltip(text, stack) {
    const tide = stack.getTagElement('HuntTide')
    if (!tide || !tide.contains('mode')) return [Text.translatable('hunt.kubejs.tip.equip').gray()]
    const route = String(stack.id).replace('kubejs:', '').replace('_necklace', '')
    const total = tide.getLong('total')
    const progress = Math.floor(total % 3600 / 24)
    const mode = String(tide.getString('mode'))
    const focus = String(tide.getString('focus'))
    const site = String(tide.getString('site'))
    const lines = [Text.translatable('hunt.kubejs.tip.progress', String(progress), Text.translatable('hunt.kubejs.mode.' + mode)).gold()]
    if (site) lines.push(Text.translatable('hunt.kubejs.tip.near', Text.translatable('hunt.kubejs.trial.' + site)).gray())
    if (route == 'headhunter' || route == 'challenger') {
        let issued = tide.getLong('delivered')
        let waiting = Math.floor(total / 1200) - issued
        if (waiting > 0) {
            let earlier = String(tide.getString('queuedFocus'))
            let event = Text.translatable(HuntCrestName(route, earlier || focus, issued % 3))
            let origin = Text.translatable(earlier ? 'hunt.kubejs.tip.earlier' : 'hunt.kubejs.tip.first')
            lines.push(Text.translatable('hunt.kubejs.tip.waiting', String(waiting), event, origin).aqua())
            lines.push(Text.translatable('hunt.kubejs.tip.retry.' + route).gray())
        }
    }
    for (let i = 0; i < 6; i++) {
        let index = Math.floor(i / 2)
        let name = ''
        if (i % 2 == 0) {
            let key = String(tide.getString('slot' + index))
            name = key.startsWith('bag_') ? 'item.kubejs.' + key.slice(4) + '_organ_bag' : 'hunt.kubejs.reward.' + key
        } else {
            name = HuntCrestName(route, focus, index)
        }
        let reward = Text.translatable(name)
        if (mode == 'bags' && i == 4) reward = Text.translatable('hunt.kubejs.tip.double', reward)
        let at = (i + 1) * 25
        let state = at <= progress ? 'past' : at - progress <= 25 ? 'next' : 'reward'
        let line = Text.translatable('hunt.kubejs.tip.' + state, String(at), reward)
        lines.push(state == 'next' ? line.gold() : state == 'past' ? line.darkGray() : line.gray())
    }
    return lines
}

function HuntSiteTooltip() {
    const lines = [Text.translatable('hunt.kubejs.tip.range').gold(), Text.translatable('hunt.kubejs.tip.bias').gray()]
    for (let site of ['feast', 'nursery', 'rose', 'factory', 'dynamo', 'dock']) {
        lines.push(Text.translatable('hunt.kubejs.tip.site', Text.translatable('hunt.kubejs.trial.' + site),
            Text.translatable('hunt.kubejs.influence.' + site)).gray())
    }
    return lines
}

for (let id of ['basic', 'headhunter', 'anatomist', 'challenger']) {
    ApplyMultiStateTooltip(new MultiStateTooltip('kubejs:' + id + '_necklace')
        .setShiftDescription(Text.translatable('hunt.kubejs.tip.shift'))
        .setShiftHoldingDescription(Text.translatable('hunt.kubejs.tip.round'))
        .setAltDescription(Text.translatable('hunt.kubejs.tip.alt'))
        .setAltHoldingDescription(Text.translatable('hunt.kubejs.tip.sites'))
        .addDefault(Text.translatable('hunt.kubejs.tip.tide').gray())
        .addDefault(Text.translatable('hunt.kubejs.tip.' + id).gray())
        .addShift(HuntRoundTooltip)
        .addAlt(HuntSiteTooltip))
}
for (let id of ['swarm_specimen', 'heavy_specimen']) {
    ApplyMultiStateTooltip(new MultiStateTooltip('kubejs:' + id)
        .addDefault(Text.translatable('hunt.kubejs.tip.specimen_range'))
        .addDefault(Text.translatable('hunt.kubejs.tip.' + id))
        .addDefault(Text.translatable('hunt.kubejs.tip.' + id + '.rate'))
        .addDefault(Text.translatable('hunt.kubejs.tip.specimen_use')))
}
