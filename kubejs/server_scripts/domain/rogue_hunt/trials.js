// priority: 500
/**
 * @typedef {{entity: string, count: number, health: number, shell: number, support?: boolean}} HuntMobSpec
 * @typedef {{pad: number, mobs: HuntMobSpec[]}} HuntPhase
 * @typedef {{id: string, address?: string, name: string, color?: string,
 *     reward?: string, material?: string | null, waves: HuntPhase[]}} HuntStation
 */
/** @type {(HuntStation & {reward: string, material: string})[]} */
const HuntStations = [
    {
        id: 'ribcage:hunt_factory', color: 'YELLOW', address: 'factory:-9,0',
        name: 'hunt.kubejs.trial.factory', reward: 'kubejs:machine_organ_bag', material: 'kubejs:furnace_iron',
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
        name: 'hunt.kubejs.trial.nursery', reward: 'kubejs:plant_organ_bag', material: 'kubejs:nursery_bud',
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
        name: 'hunt.kubejs.trial.feast', reward: 'kubejs:food_organ_bag', material: 'kubejs:feast_salt',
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
        name: 'hunt.kubejs.trial.rose', reward: 'kubejs:rose_organ_bag', material: 'kubejs:rose_thorn',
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
        name: 'hunt.kubejs.trial.dynamo', reward: 'kubejs:factory_organ_bag', material: 'kubejs:pulse_spring',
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

/** @type {Record<string, HuntStation>} */
const HuntEncounters = {}

/** @param {string} key @param {string} color @param {HuntMobSpec[][]} stages */
function HuntFormation(key, color, stages) {
    stages.forEach((mobs, index) => {
        let name = global.HuntGateName(key, index + 1)
        HuntEncounters[name] = {
            id: 'ribcage:hunt_rift_' + name, name: 'hunt.kubejs.trial.' + name,
            color: color, waves: [{ pad: 0, mobs: mobs }]
        }
    })
}

HuntFormation('web', 'GREEN', [
    [
        { entity: 'minecraft:spider', count: 5, health: 18, shell: 0 }
    ],
    [
        { entity: 'minecraft:cave_spider', count: 2, health: 18, shell: 0, support: true },
        { entity: 'minecraft:spider', count: 5, health: 26, shell: 234 }
    ],
    [
        { entity: 'minecraft:cave_spider', count: 9, health: 18, shell: 0, support: true },
        { entity: 'minecraft:spider', count: 1, health: 86, shell: 620 }
    ]
])

HuntFormation('grave', 'GREEN', [
    [
        { entity: 'graveyard:ghoul', count: 3, health: 22, shell: 0 },
        { entity: 'graveyard:revenant', count: 1, health: 30, shell: 0 }
    ],
    [
        { entity: 'graveyard:ghoul', count: 4, health: 24, shell: 0, support: true },
        { entity: 'graveyard:revenant', count: 2, health: 38, shell: 252 }
    ],
    [
        { entity: 'graveyard:ghoul', count: 4, health: 28, shell: 0 },
        { entity: 'graveyard:revenant', count: 3, health: 36, shell: 0, support: true },
        { entity: 'graveyard:nightmare', count: 1, health: 78, shell: 622 }
    ]
])

HuntFormation('cinder', 'DARK_RED', [
    [
        { entity: 'minecraft:wither_skeleton', count: 3, health: 26, shell: 0 }
    ],
    [
        { entity: 'minecraft:wither_skeleton', count: 3, health: 38, shell: 0 },
        { entity: 'minecraft:blaze', count: 2, health: 28, shell: 0 }
    ],
    [
        { entity: 'minecraft:blaze', count: 2, health: 24, shell: 0 },
        { entity: 'minecraft:wither_skeleton', count: 3, health: 30, shell: 0, support: true },
        { entity: 'minecraft:zoglin', count: 1, health: 84, shell: 530 }
    ]
])

HuntFormation('ignited', 'DARK_RED', [
    [
        { entity: 'cataclysm:ignited_berserker', count: 2, health: 28, shell: 0 },
        { entity: 'cataclysm:ignited_revenant', count: 1, health: 36, shell: 0 }
    ],
    [
        { entity: 'cataclysm:ignited_berserker', count: 3, health: 32, shell: 0 },
        { entity: 'cataclysm:ignited_revenant', count: 2, health: 40, shell: 0 }
    ],
    [
        { entity: 'cataclysm:ignited_berserker', count: 4, health: 36, shell: 0, support: true },
        { entity: 'cataclysm:ignited_revenant', count: 2, health: 54, shell: 346 }
    ]
])

HuntFormation('coven', 'DARK_PURPLE', [
    [
        { entity: 'minecraft:witch', count: 1, health: 26, shell: 0 },
        { entity: 'minecraft:vindicator', count: 3, health: 20, shell: 0 }
    ],
    [
        { entity: 'minecraft:pillager', count: 3, health: 25, shell: 0 },
        { entity: 'minecraft:witch', count: 2, health: 34, shell: 0, support: true },
        { entity: 'minecraft:vindicator', count: 2, health: 30, shell: 270 }
    ],
    [
        { entity: 'minecraft:vindicator', count: 4, health: 26, shell: 0 },
        { entity: 'minecraft:witch', count: 3, health: 26, shell: 0, support: true },
        { entity: 'minecraft:evoker', count: 1, health: 54, shell: 390 }
    ]
])

HuntFormation('cult', 'DARK_PURPLE', [
    [
        { entity: 'illagerinvasion:alchemist', count: 2, health: 22, shell: 0 },
        { entity: 'illagerinvasion:archivist', count: 2, health: 24, shell: 0 }
    ],
    [
        { entity: 'illagerinvasion:alchemist', count: 3, health: 24, shell: 0, support: true },
        { entity: 'illagerinvasion:archivist', count: 3, health: 26, shell: 0 },
        { entity: 'illagerinvasion:sorcerer', count: 1, health: 44, shell: 256 }
    ],
    [
        { entity: 'illagerinvasion:alchemist', count: 3, health: 26, shell: 0, support: true },
        { entity: 'illagerinvasion:archivist', count: 2, health: 28, shell: 0 },
        { entity: 'illagerinvasion:sorcerer', count: 2, health: 32, shell: 0 },
        { entity: 'illagerinvasion:firecaller', count: 1, health: 54, shell: 390 }
    ]
])

/**
 * @param {Internal.ItemStack} bag
 * @param {Internal.ItemStack[]} extras
 */
function HuntTrialReward(bag, extras) {
    const list = new $ListTag()
    extras.forEach(stack => {
        let saved = stack.save(new $CompoundTag())
        list.add(/** @type {typeof saved & Internal.Tag} */ (saved))
    })
    bag.getOrCreateTag().put('HuntExtras', /** @type {typeof list & Internal.Tag} */ (list))
    return bag
}

/**
 * @param {Function} handler
 * @param {object} event
 */
function HuntTrialEvent(handler, event) {
    handler(event.getTrialId(), event.getInstanceId(), event.getInitiatorId(), event.getGate(), event.getData())
}

/** @param {HuntStation} station */
function HuntWatchTrial(station) {
    GatewayEvents.opened(station.id, event => HuntTrialEvent($HuntTrial.opened, event))
    GatewayEvents.completed(station.id, event => HuntTrialEvent($HuntTrial.completed, event))
    GatewayEvents.closed(station.id, event => HuntTrialEvent($HuntTrial.closed, event))
    GatewayEvents.mobSpawned(station.id, event => {
        let mob = event.getMob()
        if (!GatewayManager.isGatewayMob(mob)) return
        $HuntTrial.mark(mob)
        let number = event.getWaveNumber()
        let phase = station.waves[number - 1]
        let type = String($ForgeRegistries.ENTITY_TYPES.getKey(mob.getType()))
        let spec = phase.mobs.find(unit => unit.entity == type)
        $HuntTrial.muster(station.id, event.getInstanceId(), event.getInitiatorId(), event.getGate(), event.getData(),
            mob, number, phase.pad, spec.health, spec.shell, !!spec.support)
    })
}

HuntStations.forEach(HuntWatchTrial)
Object.keys(HuntEncounters).forEach(name => HuntWatchTrial(HuntEncounters[name]))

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
 * @param {string} theme
 * @param {number} stage
 * @param {number} n
 * @param {number} m
 * @param {string} fallback
 * @param {boolean} finalOnly
 */
function HuntChallenge(player, necklace, theme, stage, n, m, fallback, finalOnly) {
    const tide = necklace.getTagElement('HuntTide')
    const round = Math.floor(tide.getLong('delivered') / 3)
    const info = global.HuntGateInfo(theme, tide.getInt('routeSeed'), round, stage)
    const station = HuntEncounters[info.name]
    const reward = () => HuntTrialReward(global.OrganBags.create(fallback || global.HuntGateBags[theme], n, m), [
        Item.of('kubejs:rift_crystal', info.crystals), Item.of(info.item, info.count)
    ])
    return $HuntTrial.encounter(player, station.id, necklace, finalOnly, reward,
        (data, pos) => HuntOpenGate(station, player, pos, data))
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
        let hint = Text.translatable('item.kubejs.hunt_seal')
        if (p.mainHandItem.isEmpty()) {
            let brief = Text.translatable(station.name.replace('.trial.', '.brief.'))
            brief = Text.translatable('hunt.kubejs.trial.altar_reward', brief,
                Text.translatable('item.' + station.reward.replace(':', '.')),
                Text.translatable('item.' + station.material.replace(':', '.')))
            let message = Text.translatable('hunt.kubejs.trial.brief', Text.translatable(station.name), hint, brief)
            p.tell(/** @type {typeof message & net.minecraft.network.chat.Component} */ (message))
            event.cancel()
            return
        }
        let fee = Item.of(/** @type {Special.Item} */ ('kubejs:hunt_seal'))
        let reward = HuntTrialReward(Item.of(/** @type {Special.Item} */ (station.reward)), [
            Item.of(/** @type {Special.Item} */ (station.material), 2)
        ])
        let pos = /** @type {BlockPos} */ (b.pos.east(8))
        /** @type {(data: Internal.CompoundTag) => Internal.Entity | null} */
        let spawn = data => {
            for (let dy = 0; dy <= 3; dy++) if (!level.isEmptyBlock(pos.above(dy))) return null
            return HuntOpenGate(station, p, pos, data)
        }
        let ok = $HuntTrial.offer(p, station.id, b.pos, fee, reward, spawn)
        if (!ok) p.tell(Text.translatable('hunt.kubejs.trial.failed',
            Text.translatable(station.name), hint))
    }
    event.cancel()
})
