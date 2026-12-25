// priority: 500
/**
 * @typedef {{entity: string, count: number, health: number, shell: number, support?: boolean}} HuntMobSpec
 * @typedef {{pad: number, mobs: HuntMobSpec[]}} HuntPhase
 * @typedef {{id: string, address?: string, name: string, fee?: string, hint?: string, color?: string,
 *     reward?: string, waves: HuntPhase[]}} HuntStation
 */
/** @type {HuntStation[]} */
const HuntStations = [
    {
        id: 'ribcage:hunt_dock', color: 'AQUA', address: 'dock:-27,-19',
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
        id: 'ribcage:hunt_factory', color: 'YELLOW', address: 'factory:-9,0',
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
        id: 'ribcage:hunt_nursery', color: 'GREEN', address: 'nursery:-17,0',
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
    },
    {
        id: 'ribcage:hunt_feast', address: 'feast:-4,-12', color: 'RED',
        name: 'hunt.kubejs.trial.feast', fee: 'kubejs:swarm_specimen', hint: 'item.kubejs.swarm_specimen',
        reward: 'kubejs:food_organ_bag',
        waves: [
            { pad: 0, mobs: [
                { entity: 'minecraft:husk', count: 1, health: 35, shell: 0, support: true },
                { entity: 'minecraft:spider', count: 5, health: 18, shell: 200 }
            ] },
            { pad: 0, mobs: [
                { entity: 'minecraft:witch', count: 2, health: 36, shell: 0, support: true },
                { entity: 'minecraft:ravager', count: 1, health: 100, shell: 2300 },
                { entity: 'minecraft:vindicator', count: 2, health: 30, shell: 0 }
            ] }
        ]
    },
    {
        id: 'ribcage:hunt_rose', address: 'rose:-6,7', color: 'LIGHT_PURPLE',
        name: 'hunt.kubejs.trial.rose', fee: 'kubejs:swarm_specimen', hint: 'item.kubejs.swarm_specimen',
        reward: 'kubejs:rose_organ_bag',
        waves: [
            { pad: 1, mobs: [
                { entity: 'minecraft:cave_spider', count: 3, health: 16, shell: 0, support: true },
                { entity: 'minecraft:stray', count: 2, health: 28, shell: 972 }
            ] },
            { pad: 2, mobs: [
                { entity: 'minecraft:pillager', count: 2, health: 38, shell: 0, support: true },
                { entity: 'minecraft:witch', count: 1, health: 55, shell: 3545 },
                { entity: 'minecraft:cave_spider', count: 4, health: 18, shell: 0 }
            ] }
        ]
    },
    {
        id: 'ribcage:hunt_dynamo', address: 'dynamo:-9,-13', color: 'YELLOW',
        name: 'hunt.kubejs.trial.dynamo', fee: 'kubejs:heavy_specimen', hint: 'item.kubejs.heavy_specimen',
        reward: 'kubejs:factory_organ_bag',
        waves: [
            { pad: 1, mobs: [
                { entity: 'cataclysm:the_watcher', count: 1, health: 66, shell: 2334 },
                { entity: 'minecraft:husk', count: 3, health: 32, shell: 0 }
            ] },
            { pad: 2, mobs: [
                { entity: 'minecraft:pillager', count: 3, health: 30, shell: 0 },
                { entity: 'cataclysm:the_watcher', count: 2, health: 72, shell: 7128 }
            ] }
        ]
    }
]

/** @type {HuntStation[]} */
const HuntEncounters = [
    {
        id: 'ribcage:hunt_rift_web_start', name: 'hunt.kubejs.trial.web_start', color: 'GREEN', reward: 'kubejs:infected_organ_bag',
        waves: [
            { pad: 0, mobs: [
                { entity: 'minecraft:spider', count: 4, health: 18, shell: 0 }
            ] }
        ]
    },
    {
        id: 'ribcage:hunt_rift_web', name: 'hunt.kubejs.trial.web', color: 'GREEN', reward: 'kubejs:infected_organ_bag',
        waves: [ { pad: 0, mobs: [
            { entity: 'minecraft:cave_spider', count: 2, health: 18, shell: 0, support: true },
            { entity: 'minecraft:spider', count: 4, health: 26, shell: 234 }
        ] } ]
    },
    {
        id: 'ribcage:hunt_rift_web_end', name: 'hunt.kubejs.trial.web_end', color: 'GREEN', reward: 'kubejs:infected_organ_bag',
        waves: [
            { pad: 0, mobs: [
                { entity: 'minecraft:spider', count: 3, health: 24, shell: 0 },
                { entity: 'minecraft:cave_spider', count: 2, health: 16, shell: 0 }
            ] },
            { pad: 0, mobs: [
                { entity: 'minecraft:cave_spider', count: 3, health: 18, shell: 0, support: true },
                { entity: 'minecraft:spider', count: 1, health: 86, shell: 620 }
            ] }
        ]
    },
    {
        id: 'ribcage:hunt_rift_cinder_start', name: 'hunt.kubejs.trial.cinder_start', color: 'DARK_RED', reward: 'kubejs:nether_organ_bag',
        waves: [
            { pad: 0, mobs: [
                { entity: 'minecraft:wither_skeleton', count: 2, health: 26, shell: 0 }
            ] }
        ]
    },
    {
        id: 'ribcage:hunt_rift_cinder', name: 'hunt.kubejs.trial.cinder', color: 'DARK_RED', reward: 'kubejs:nether_organ_bag',
        waves: [ { pad: 0, mobs: [
            { entity: 'minecraft:wither_skeleton', count: 2, health: 38, shell: 0 },
            { entity: 'minecraft:blaze', count: 2, health: 28, shell: 0 }
        ] } ]
    },
    {
        id: 'ribcage:hunt_rift_cinder_end', name: 'hunt.kubejs.trial.cinder_end', color: 'DARK_RED', reward: 'kubejs:nether_organ_bag',
        waves: [
            { pad: 0, mobs: [
                { entity: 'minecraft:blaze', count: 2, health: 24, shell: 0 }
            ] },
            { pad: 0, mobs: [
                { entity: 'minecraft:wither_skeleton', count: 2, health: 30, shell: 0, support: true },
                { entity: 'minecraft:zoglin', count: 1, health: 84, shell: 530 }
            ] }
        ]
    },
    {
        id: 'ribcage:hunt_rift_coven_start', name: 'hunt.kubejs.trial.coven_start', color: 'DARK_PURPLE', reward: 'kubejs:magic_organ_bag',
        waves: [
            { pad: 0, mobs: [
                { entity: 'minecraft:witch', count: 1, health: 26, shell: 0 },
                { entity: 'minecraft:vindicator', count: 1, health: 20, shell: 0 }
            ] }
        ]
    },
    {
        id: 'ribcage:hunt_rift_coven', name: 'hunt.kubejs.trial.coven', color: 'DARK_PURPLE', reward: 'kubejs:magic_organ_bag',
        waves: [
            { pad: 0, mobs: [{ entity: 'minecraft:pillager', count: 3, health: 25, shell: 0 }] },
            { pad: 0, mobs: [
                { entity: 'minecraft:witch', count: 1, health: 34, shell: 0, support: true },
                { entity: 'minecraft:vindicator', count: 2, health: 30, shell: 270 }
            ] }
        ]
    },
    {
        id: 'ribcage:hunt_rift_coven_end', name: 'hunt.kubejs.trial.coven_end', color: 'DARK_PURPLE', reward: 'kubejs:magic_organ_bag',
        waves: [
            { pad: 0, mobs: [
                { entity: 'minecraft:vindicator', count: 2, health: 26, shell: 0 },
                { entity: 'minecraft:witch', count: 1, health: 24, shell: 0 }
            ] },
            { pad: 0, mobs: [
                { entity: 'minecraft:witch', count: 2, health: 26, shell: 0, support: true },
                { entity: 'minecraft:evoker', count: 1, health: 54, shell: 390 }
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

HuntStations.concat(HuntEncounters).forEach(station => {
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
        .size(GatewaySize.MEDIUM).color(Color[station.color])
        .rules(new GatewayRules(7, 30, false, false, false, true, true, 48, 32, 0))
        .display(GatewayCurtainBossEventSettings).duration(3000).prepare(80)
    station.waves.forEach(phase => trial.wave(wave => {
        phase.mobs.forEach(spec => wave.mob(spec.entity, spec.count))
    }))
    return trial
}

/**
 * @param {HuntStation} station
 * @param {Player | Internal.ServerPlayer} player
 * @param {BlockPos} pos
 * @param {Internal.CompoundTag} data
 * @returns {Internal.Entity | null}
 */
function HuntOpenGate(station, player, pos, data) {
    const level = player.level
    const attempt = String(data.getUUID('attemptId'))
    const run = String(data.getString('runId'))
    if (HuntBuildTrial(station).data(data).open(player, pos) != 'SUCCESS') return null
    const nearby = level.getEntitiesWithin(AABB.ofBlock(pos).inflate(2))
    for (let i = 0; i < nearby.size(); i++) {
        let gate = /** @type {Internal.Entity & {getTrialId(): string, getTrialData(): Internal.CompoundTag}} */ (nearby.get(i))
        if (!(gate instanceof $GatewayEntity) || String(gate.getTrialId()) != station.id) continue
        let tag = gate.getTrialData()
        if (tag && tag.hasUUID('attemptId') && String(tag.getUUID('attemptId')) == attempt && String(tag.getString('runId')) == run) return gate
    }
    return null
}

/**
 * @param {Internal.ServerPlayer} player
 * @param {Internal.ItemStack} necklace
 */
function HuntChallenge(player, necklace) {
    const tide = necklace.getTagElement('HuntTide')
    const issued = tide.getLong('delivered')
    if (issued >= Math.floor(tide.getLong('total') / HuntTideNodeUnits)) return
    const theme = HuntRoundFocus(tide, 'challenger', Math.floor(issued / 3))
    const id = 'ribcage:hunt_rift_' + theme + ['_start', '', '_end'][issued % 3]
    const event = HuntEncounters.find(station => station.id == id)
    if (!event) return
    const opened = $HuntTrial.encounter(player, event.id, necklace, Item.of(/** @type {Special.Item} */ (event.reward)), (data, pos) => {
        return HuntOpenGate(event, player, pos, data)
    })
    if (opened && issued % 3 == 2) HuntQueuedFocus(tide, 'challenger')
}

BlockEvents.rightClicked(/** @type {Special.Block} */ ('kubejs:hunt_altar'), event => {
    const b = event.block
    const level = event.level
    if (String(level.dimension) != ROGUE_HUNT_DIM || b.y != 64) return
    const address = String($HuntPavilion.huntAddress(level, b.pos))
    const station = HuntStations.find(s => s.address == address)
    if (!station) return
    const p = event.player
    if (event.hand == 'main_hand' && IsLiveHunter(p)) {
        if (p.mainHandItem.isEmpty()) {
            p.tell(Text.translatable('hunt.kubejs.trial.brief', Text.translatable(station.name),
                Text.translatable(station.hint), Text.translatable(station.name.replace('.trial.', '.brief.')),
                Text.translatable(station.name.replace('.trial.', '.influence.'))))
            event.cancel()
            return
        }
        let fee = Item.of(/** @type {Special.Item} */ (station.fee))
        let reward = station.reward ? Item.of(/** @type {Special.Item} */ (station.reward)) : Item.empty
        let pos = /** @type {BlockPos} */ (b.pos.east(8))
        /** @type {(data: Internal.CompoundTag) => Internal.Entity | null} */
        let spawn = data => {
            for (let dy = 0; dy <= 3; dy++) if (!level.isEmptyBlock(pos.above(dy))) return null
            return HuntOpenGate(station, p, pos, data)
        }
        let ok = $HuntTrial.offer(p, station.id, b.pos, fee, reward, spawn)
        if (!ok) p.tell(Text.translatable('hunt.kubejs.trial.failed',
            Text.translatable(station.name), Text.translatable(station.hint)))
    }
    event.cancel()
})
