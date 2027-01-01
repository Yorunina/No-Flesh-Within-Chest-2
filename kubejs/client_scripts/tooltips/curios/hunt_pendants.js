// priority: 500
const HuntTipConfig = /** @type {typeof global & {HuntSequences: Record<string, string[]>, HuntGateBags: Record<string, string>, HuntGateInfo: (theme: string, seed: number, round: number, stage: number) => {name: string}}} */ (global)

/** @param {string} key @param {string} focus @param {number} seed @param {number} round @param {number} stage */
function HuntRewardTip(key, focus, seed, round, stage) {
    const parts = key.split(':')
    const gate = parts[0] == 'gate'
    const type = gate ? (parts[2] || HuntTipConfig.HuntGateBags[focus]) : parts[0]
    const name = !type || type == 'random' ? 'hunt.kubejs.tip.random' : 'item.kubejs.' + type + '_organ_bag'
    const rank = /** @type {Record<string, string>} */ ({ fine: 'T1', rare: 'T2', epic: 'T3' })[type]
    const bag = Text.translatable('hunt.kubejs.tip.pick', rank ? Text.translatable('hunt.kubejs.tip.tier_bag', rank) : Text.translatable(name), parts[1][0], parts[1][1])
    if (!gate) return bag
    const title = focus ? 'hunt.kubejs.trial.' + HuntTipConfig.HuntGateInfo(focus, seed, round, stage).name : 'hunt.kubejs.tip.unknown'
    return Text.translatable('hunt.kubejs.tip.win', Text.translatable(title), bag)
}

/**
 * @param {Internal.List<any>} text
 * @param {Internal.ItemStack} stack
 */
function HuntRoundTooltip(text, stack) {
    const tide = stack.getTagElement('HuntTide')
    const route = String(stack.id).slice(7, -9).replace('anatomist', 'basic')
    const total = tide ? tide.getLong('total') : 0
    const progress = Math.floor(total % 3600 / 24)
    const ready = tide && tide.contains('slot5')
    const focus = ready ? String(tide.getString('focus')) : ''
    const seed = ready ? tide.getInt('routeSeed') : 0
    const round = Math.floor(total / 3600)
    const lines = [Text.translatable('hunt.kubejs.tip.charge', String(progress)).gold()]
    if (ready && tide.contains('queuedFocus')) {
        let issued = tide.getLong('delivered')
        let reached = Math.floor(total / 1200)
        let count = route == 'headhunter' ? Math.floor(reached / 3) - Math.floor(issued / 3) : reached - issued
        let stage = route == 'headhunter' ? 3 : issued % 3 + 1
        let index = stage * 2 - 1
        let pendingRound = Math.floor(issued / 3)
        let key = pendingRound == round ? String(tide.getString('slot' + index)) : HuntTipConfig.HuntSequences[route][index]
        let next = HuntRewardTip(key, String(tide.getString('queuedFocus')), seed, pendingRound, stage)
        lines.push(Text.translatable('hunt.kubejs.tip.pending', String(count), next).aqua())
    }
    for (let i = 0; i < 6; i++) {
        let key = ready ? String(tide.getString('slot' + i)) : HuntTipConfig.HuntSequences[route][i]
        let reward = HuntRewardTip(key, focus, seed, round, (i + 1) / 2)
        let at = (i + 1) * 25
        let state = at <= progress ? 'past' : at - progress <= 25 ? 'next' : 'reward'
        let line = Text.translatable('hunt.kubejs.tip.' + state, String(at), reward)
        lines.push(state == 'next' ? line.gold() : state == 'past' ? line.darkGray() : line.gray())
    }
    return lines
}

for (let id of Object.keys(HuntTipConfig.HuntSequences).concat(['anatomist'])) {
    ApplyMultiStateTooltip(new MultiStateTooltip('kubejs:' + id + '_necklace')
        .setShiftDescription(Text.translatable('hunt.kubejs.tip.shift'))
        .setShiftHoldingDescription(Text.translatable('hunt.kubejs.tip.round'))
        .addDefault(Text.translatable('hunt.kubejs.tip.tide').gray())
        .addDefault(Text.translatable('hunt.kubejs.tip.' + id).gray())
        .addShift(HuntRoundTooltip))
}
