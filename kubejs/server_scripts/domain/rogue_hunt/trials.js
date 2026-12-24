// priority: 500
/**
 * @typedef {{entity: string, count: number, health: number, shell: number, support?: boolean}} HuntMobSpec
 * @typedef {{pad: number, mobs: HuntMobSpec[]}} HuntPhase
 * @typedef {{id: string, x: number, z: number, name: string, fee: string, hint: string,
 *     reward?: string, waves: HuntPhase[]}} HuntStation
 */
/** @type {HuntStation[]} */
const HuntStations = [
    {
        id: 'ribcage:hunt_dock', x: 400, z: 6,
        name: 'hunt.kubejs.trial.dock', fee: 'kubejs:dual_bait', hint: 'item.kubejs.dual_bait',
        waves: [
            { pad: 0, mobs: [
                { entity: 'minecraft:drowned', count: 2, health: 36, shell: 0, support: true },
                { entity: 'minecraft:husk', count: 4, health: 26, shell: 1174 }
            ] },
            { pad: -1, mobs: [
                { entity: 'minecraft:skeleton', count: 2, health: 32, shell: 0 },
                { entity: 'minecraft:drowned', count: 3, health: 52, shell: 4748 }
            ] },
            { pad: 1, mobs: [
                { entity: 'minecraft:pillager', count: 2, health: 44, shell: 0, support: true },
                { entity: 'minecraft:vindicator', count: 1, health: 72, shell: 11928 },
                { entity: 'minecraft:drowned', count: 3, health: 40, shell: 3560 }
            ] },
            { pad: 2, mobs: [
                { entity: 'minecraft:drowned', count: 2, health: 56, shell: 0, support: true },
                { entity: 'minecraft:husk', count: 2, health: 96, shell: 23904 },
                { entity: 'minecraft:skeleton', count: 2, health: 42, shell: 5958 }
            ] }
        ]
    },
    {
        id: 'ribcage:hunt_factory', x: 400, z: -74,
        name: 'hunt.kubejs.trial.factory', fee: 'kubejs:heavy_specimen', hint: 'item.kubejs.heavy_specimen',
        reward: 'kubejs:machine_organ_bag',
        waves: [
            { pad: -1, mobs: [
                { entity: 'minecraft:pillager', count: 2, health: 28, shell: 0 },
                { entity: 'cataclysm:the_watcher', count: 1, health: 68, shell: 5932 }
            ] },
            { pad: 1, mobs: [
                { entity: 'minecraft:vindicator', count: 2, health: 44, shell: 4756 },
                { entity: 'minecraft:pillager', count: 2, health: 36, shell: 0 }
            ] },
            { pad: -1, mobs: [
                { entity: 'cataclysm:the_watcher', count: 2, health: 84, shell: 17916 },
                { entity: 'minecraft:pillager', count: 2, health: 44, shell: 0 },
                { entity: 'minecraft:husk', count: 1, health: 40, shell: 0 }
            ] }
        ]
    },
    {
        id: 'ribcage:hunt_nursery', x: 400, z: 86,
        name: 'hunt.kubejs.trial.nursery', fee: 'kubejs:swarm_specimen', hint: 'item.kubejs.swarm_specimen',
        reward: 'kubejs:plant_organ_bag',
        waves: [
            { pad: 0, mobs: [
                { entity: 'minecraft:husk', count: 1, health: 32, shell: 0, support: true },
                { entity: 'minecraft:spider', count: 4, health: 18, shell: 582 }
            ] },
            { pad: 0, mobs: [
                { entity: 'minecraft:husk', count: 2, health: 36, shell: 0, support: true },
                { entity: 'minecraft:spider', count: 5, health: 22, shell: 1778 }
            ] },
            { pad: 0, mobs: [
                { entity: 'minecraft:husk', count: 2, health: 48, shell: 0, support: true },
                { entity: 'minecraft:spider', count: 4, health: 30, shell: 3570 },
                { entity: 'minecraft:cave_spider', count: 2, health: 16, shell: 1184 }
            ] }
        ]
    }
]

/**
 * @param {Function} handler
 * @param {object} event
 */
function HuntTrialEvent(handler, event) {
    handler(event.getTrialId(), event.getInstanceId(), event.getInitiatorId(), event.getGate(), event.getData())
}

HuntStations.forEach(station => {
    GatewayEvents.opened(station.id, event => HuntTrialEvent($HuntTrial.opened, event))
    GatewayEvents.completed(station.id, event => HuntTrialEvent($HuntTrial.completed, event))
    GatewayEvents.closed(station.id, event => HuntTrialEvent($HuntTrial.closed, event))
    GatewayEvents.mobSpawned(station.id, event => {
        let mob = event.getMob()
        if (!GatewayManager.isGatewayMob(mob)) return
        $HuntTrial.mark(mob)
        let number = event.getWaveNumber()
        let phase = station.waves[number - 1]
        let spec = phase.mobs.find(unit => unit.entity == String(mob.type))
        $HuntTrial.muster(station.id, event.getInstanceId(), event.getInitiatorId(), event.getGate(), event.getData(),
            mob, number, phase.pad, spec.health, spec.shell, !!spec.support)
    })
})

/**
 * @param {HuntStation} station
 */
function HuntBuildTrial(station) {
    let trial = GatewayBuilder.create(station.id).name(Text.translatable(station.name))
        .size(GatewaySize.MEDIUM).color(station.id == 'ribcage:hunt_factory' ? Color.YELLOW : station.reward ? Color.GREEN : Color.AQUA)
        .rules(new GatewayRules(7, 30, false, false, false, true, true, 48, 32, 0))
        .display(GatewayCurtainBossEventSettings).duration(3000).prepare(80)
    station.waves.forEach(phase => trial.wave(wave => {
        phase.mobs.forEach(spec => wave.mob(spec.entity, spec.count))
    }))
    return trial.build()
}

BlockEvents.rightClicked('minecraft:lodestone', event => {
    let b = event.block
    if (String(event.level.dimension) != ROGUE_HUNT_DIM || b.y != 64) return
    let station = HuntStations.find(s => s.x == b.x && s.z == b.z)
    if (!station) return
    let p = event.player
    if (event.hand == 'main_hand' && IsLiveHunter(p)) {
        let pendant = GetHuntPendant(p)
        let tide = station.reward && pendant.route == 'challenger' ? pendant.stack.getTagElement('HuntTide') : null
        let bonus = tide && tide.getInt('trials') > 0
        let reward = station.reward ? Item.of(station.reward, bonus ? 2 : 1) : Item.empty
        let ok = $HuntTrial.open(p, station.id, b.pos, Item.of(station.fee), reward, data => {
            let level = event.level
            let pos = b.pos.east(8)
            for (let dy = 0; dy <= 3; dy++) if (!level.isEmptyBlock(pos.above(dy))) return 'BLOCKED'
            return GatewayManager.trial(station.id).data(data).tryOpen(level, p, HuntBuildTrial(station), pos.x + 0.5, pos.y, pos.z + 0.5)
        })
        if (ok && tide && bonus) tide.putInt('trials', tide.getInt('trials') - 1)
        if (!ok) p.tell(Text.translatable('hunt.kubejs.trial.failed',
            Text.translatable(station.name), Text.translatable(station.hint)))
    }
    event.cancel()
})
