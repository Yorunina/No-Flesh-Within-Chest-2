// priority: 750
const HuntTideConfig = /** @type {typeof global & {HuntSequences: Record<string, string[]>, HuntGateBags: Record<string, string>, OrganBagCategories: string[]}} */ (global)

/** @param {string} key @param {string} focus */
function HuntTideSpec(key, focus) {
    const parts = key.split(':')
    const gate = parts[0] == 'gate'
    const type = gate ? HuntTideConfig.HuntGateBags[focus] : parts[0]
    if (!gate && HuntTideConfig.OrganBagCategories.indexOf(type) < 0) return key
    const size = OrganBagPool(type).length
    if (!size) {
        console.error('Empty hunt organ pool: ' + type)
        return gate ? 'gate:31:fine' : 'fine:31'
    }
    const spec = global.OrganBags.spec(size, Number(parts[1][0]), Number(parts[1][1]))
    return parts[0] + ':' + spec.n + spec.m
}

/**
 * @param {Internal.CompoundTag} tide
 * @param {string} route
 * @param {number} round
 */
function HuntRoundFocus(tide, route, round) {
    const variants = Object.keys(HuntTideConfig.HuntGateBags)
    const seed = tide.getInt('routeSeed') + (route == 'blood_pact' ? 0 : round * 7919)
    return variants[$RandomSource.create(seed).nextInt(variants.length)]
}

/**
 * @param {Internal.CompoundTag} tide
 * @param {string} route
 * @param {number} round
 */
function HuntRollRound(tide, route, round) {
    const rewards = HuntTideConfig.HuntSequences[route]
    const types = rewards.some(key => key.startsWith('random:'))
        ? HuntTideConfig.OrganBagCategories.filter(type => OrganBagPool(type).length && !rewards.some(key => key.startsWith(type + ':'))) : []
    const focus = rewards.some(key => key.startsWith('gate:')) ? HuntRoundFocus(tide, route, round) : ''
    tide.putString('focus', focus)
    for (let i = 0; i < rewards.length; i++) {
        let key = rewards[i]
        if (key.startsWith('random:')) {
            let index = Math.floor(Math.random() * types.length)
            key = types.length ? types.splice(index, 1)[0] + key.slice(6) : 'fine:31'
        }
        tide.putString('slot' + i, HuntTideSpec(key, focus))
    }
}

/**
 * @param {ReturnType<typeof GetHuntPendant>} pendant
 */
function HuntCurrentRound(pendant) {
    const tide = pendant.stack.getOrCreateTagElement('HuntTide')
    if (!tide.contains('slot5')) {
        if (!tide.contains('routeSeed')) tide.putInt('routeSeed', Math.floor(Math.random() * 2147483647))
        if (tide.contains('mode')) {
            tide.remove('mode')
            tide.remove('site')
            tide.remove('queuedFocus')
        }
        if (pendant.route == 'challenger' || pendant.route == 'headhunter') HuntQueuedGate(pendant, tide)
        HuntRollRound(tide, pendant.route, Math.floor(tide.getLong('total') / 3600))
    }
    return tide
}

/** @param {ReturnType<typeof GetHuntPendant>} pendant @param {Internal.CompoundTag} tide */
function HuntQueuedGate(pendant, tide) {
    const node = $HuntTrial.nextGate(pendant.stack, pendant.route == 'headhunter')
    if (node) tide.putString('queuedFocus', HuntRoundFocus(tide, pendant.route, Math.floor((node - 1) / 3)))
    else tide.remove('queuedFocus')
    return node
}

/**
 * @param {Internal.ServerPlayer} player
 * @param {ReturnType<typeof GetHuntPendant>} pendant
 * @param {Internal.CompoundTag} tide
 */
function HuntTryGate(player, pendant, tide) {
    const node = HuntQueuedGate(pendant, tide)
    if (!node) return
    const stage = (node - 1) % 3 + 1
    const focus = String(tide.getString('queuedFocus'))
    const index = stage * 2 - 1
    const current = Math.floor((node - 1) / 3) == Math.floor(tide.getLong('total') / 3600)
    const key = current ? String(tide.getString('slot' + index)) : HuntTideSpec(HuntTideConfig.HuntSequences[pendant.route][index], focus)
    const parts = key.split(':')
    if (HuntChallenge(player, pendant.stack, focus, stage, Number(parts[1][0]), Number(parts[1][1]), parts[2], pendant.route == 'headhunter')) {
        HuntQueuedGate(pendant, tide)
    }
}

/**
 * @param {Internal.ServerPlayer} player
 * @param {ReturnType<typeof GetHuntPendant>} pendant
 * @param {Internal.CompoundTag} tag
 */
function HuntAdvance(player, pendant, tag) {
    const tide = HuntCurrentRound(pendant)
    const before = Math.floor(tide.getLong('total') / 600)
    $HuntField.advanceTide(pendant.stack, tag)
    const after = Math.floor(tide.getLong('total') / 600)
    let gate = false
    for (let step = before + 1; step <= after; step++) {
        let index = (step - 1) % 6
        let reward = String(tide.getString('slot' + index)).split(':')
        if (reward[0] == 'gate') gate = true
        else $HuntField.grant(player, global.OrganBags.create(reward[0], Number(reward[1][0]), Number(reward[1][1])))
        if (index == 5) HuntRollRound(tide, pendant.route, step / 6)
    }
    if (gate) HuntTryGate(player, pendant, tide)
}

/**
 * @param {Internal.ServerPlayer} player
 * @param {number} rank
 * @param {number} gain
 */
function HuntDropPendant(player, rank, gain) {
    if (rank < 1 || gain <= 0 || Math.random() >= gain / 3600) return
    const route = RandomGet(rank < 3 ? ['thorn', 'escapement'] : ['astrolabe', 'blood_pact'])
    const stack = Item.of('kubejs:' + route + '_necklace')
    HuntCurrentRound({ route: route, stack: stack })
    $HuntField.grant(player, stack)
}
