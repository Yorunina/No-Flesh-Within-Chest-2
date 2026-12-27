// priority: 750
const HuntTideModes = ['supply', 'pay', 'bags', 'crowd', 'tough', 'tonic']
/** @type {Record<string, string[]>} */
const HuntTideSites = {
    feast: ['food'], nursery: ['plant', 'nature'], rose: ['rose'],
    factory: ['machine'], dynamo: ['factory'], dock: []
}
/** @type {Record<string, string[]>} */
const HuntTideRoutes = {
    basic: ['starter'], headhunter: ['vindicator', 'witch', 'cave_spider'],
    anatomist: ['honey', 'acid', 'rotten'], challenger: ['web', 'cinder', 'coven']
}
/** @type {Record<string, Special.MobEffect>} */
const HuntTideEffects = {
    speed: 'minecraft:speed', strength: 'minecraft:strength', absorption: 'minecraft:absorption',
    resistance: 'minecraft:resistance', regeneration: 'minecraft:regeneration',
    true_shot: 'potioncore:true_shot', magic_focus: 'potioncore:magic_focus', sustenance: 'farm_and_charm:sustenance'
}

/**
 * @param {Internal.ServerPlayer} player
 * @param {number} radius
 */
function HuntNearbySite(player, radius) {
    const address = String($HuntPavilion.huntAddress(player.level, player.blockPosition()))
    if (!address) return ''
    const parts = address.split(':')
    const offset = parts[1].split(',').map(Number)
    return offset[0] * offset[0] + offset[1] * offset[1] <= radius * radius ? parts[0] : ''
}

/**
 * @param {Internal.CompoundTag} tide
 * @param {string} route
 * @param {number} round
 */
function HuntRoundFocus(tide, route, round) {
    // 受阻的遭遇或未生成的首领仍用原轮次，不随当前预告重抽。
    const variants = HuntTideRoutes[route]
    const random = $RandomSource.create(tide.getInt('routeSeed') + round * 7919)
    return variants[random.nextInt(variants.length)]
}

/**
 * @param {Internal.ServerPlayer} player
 * @param {Internal.CompoundTag} tide
 * @param {string} route
 */
function HuntRollRound(player, tide, route) {
    if (!tide.contains('routeSeed')) tide.putInt('routeSeed', Math.floor(Math.random() * 2147483647))
    const round = Math.floor(tide.getLong('total') / (HuntTideNodeUnits * 3))
    const nearby = HuntNearbySite(player, 48)
    const site = HuntTideSites[nearby] ? nearby : ''
    const types = HuntOrganCategories()
    const local = (HuntTideSites[site] || []).filter(type => types.indexOf(type) >= 0)
    const bag = () => 'bag_' + RandomGet(local.length && Math.random() < 0.4 ? local : types)
    let mode = 'normal'
    const starter = route == 'basic' && round == 0
    if (!starter) {
        if (site == 'dock' && Math.random() < 0.4) mode = 'tough'
        else if (Math.random() < 0.5) mode = RandomGet(HuntTideModes)
    }
    let slots = [bag(), bag(), bag()]
    if (mode == 'supply') {
        slots[1] = RandomGet(['bread', 'soup'])
        slots[2] = 'iron'
    } else if (mode == 'pay') {
        slots[1] = 'coins'
    } else if (mode == 'tonic') {
        let effects = Shuffle(Object.keys(HuntTideEffects))
        slots[1] = effects[0]
        slots[2] = effects[1]
    } else if (!starter && mode != 'bags' && Math.random() < 0.6) {
        slots[1] = RandomGet(['coins', 'bread', 'soup', 'iron'])
    }
    tide.putString('site', site)
    tide.putString('focus', HuntRoundFocus(tide, route, round))
    for (let i = 0; i < slots.length; i++) tide.putString('slot' + i, slots[i])
    tide.putString('mode', mode)
    if (round && (route == 'headhunter' || route == 'challenger')) HuntQueuedFocus(tide, route)
}

/**
 * @param {Internal.CompoundTag} tide
 * @param {string} route
 */
function HuntQueuedFocus(tide, route) {
    // 只给提示保留最早未出场那轮的主题，结算仍以 delivered 为准。
    const waiting = Math.floor(tide.getLong('delivered') / 3)
    const current = Math.floor(tide.getLong('total') / (HuntTideNodeUnits * 3))
    if (waiting < current) tide.putString('queuedFocus', HuntRoundFocus(tide, route, waiting))
    else tide.remove('queuedFocus')
}

/**
 * @param {Internal.ServerPlayer} player
 * @param {ReturnType<typeof GetHuntPendant>} pendant
 */
function HuntCurrentRound(player, pendant) {
    const tide = pendant.stack.getOrCreateTagElement('HuntTide')
    if (!tide.contains('mode')) HuntRollRound(player, tide, pendant.route)
    return tide
}

/**
 * @param {Internal.ServerPlayer} player
 * @param {string} key
 * @param {number} [count]
 */
function HuntGiveReward(player, key, count) {
    if (key.startsWith('bag_')) HuntGiveTideBag(player, key.slice(4), count || 1)
    else if (key == 'coins') $HuntField.grant(player, Item.of('lightmanscurrency:coin_copper', 6))
    else if (key == 'bread') $HuntField.grant(player, Item.of('bakery:croissant', 2))
    else if (key == 'soup') $HuntField.grant(player, Item.of('farm_and_charm:barley_soup'))
    else if (key == 'iron') $HuntField.grant(player, Item.of('minecraft:iron_ingot'))
    else if (HuntTideEffects[key]) {
        let id = HuntTideEffects[key]
        let duration = key == 'regeneration' ? 300 : 1200
        let current = player.getEffect(id)
        if (current && (current.getAmplifier() > 0 || current.getDuration() < 0 || current.getDuration() >= duration)) return
        if (player.addEffect(new $MobEffectInstance(id, duration, 0, true, false, true))) {
            player.persistentData.putLong('hunt_tide_' + key, player.level.time + duration)
        }
    }
}

// 离线时药水倒计时暂停；只平移本次猎体的到期标记，不重新施加效果。
/** @param {Player} player */
function HuntResumeTideEffects(player) {
    const data = player.persistentData
    if (!data.contains('hunt_tide_paused')) return
    const elapsed = player.level.time - data.getLong('hunt_tide_paused')
    data.remove('hunt_tide_paused')
    if (String(player.level.dimension) != ROGUE_HUNT_DIM) return
    for (let key of Object.keys(HuntTideEffects)) {
        let marker = 'hunt_tide_' + key
        if (data.contains(marker)) data.putLong(marker, data.getLong(marker) + elapsed)
    }
}

/** @param {Internal.ServerPlayer} player */
function HuntEndTideEffects(player) {
    const data = player.persistentData
    for (let key of Object.keys(HuntTideEffects)) {
        let marker = 'hunt_tide_' + key
        let expires = data.getLong(marker)
        if (!expires) continue
        data.remove(marker)
        let id = HuntTideEffects[key]
        let effect = player.getEffect(id)
        if (effect && effect.getAmplifier() == 0 && effect.isAmbient() && !effect.isVisible() &&
            effect.getDuration() > 0 && Math.abs(expires - player.level.time - effect.getDuration()) <= 1) {
            player.removeEffect(id)
        }
    }
}
