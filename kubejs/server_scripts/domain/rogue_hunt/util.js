// priority: 1500

const ROGUE_HUNT_DIM = 'kubejs:rogue_hunt'
const ROGUE_HUNT_PLAYER_TYPE = 'rogue_hunt'
const HuntTideNodeUnits = 1200
const ARENA_SUMMON_ID = 'kubejs_arena_summon_id'
const RogueHuntHealthUUID = UUID.fromString('3c7d2a91-6e54-4b18-9f0d-1a8c4b7e2f63')
const RogueHuntAttackUUID = UUID.fromString('a91f4c22-0b7e-4d65-8c13-9e6a2d5f84b0')
const RogueHuntArmorUUID = UUID.fromString('51b8e0d4-9c27-4f1a-a6d3-08e7c4b92f15')
const RogueHuntFollowUUID = UUID.fromString('e2c09b74-5a16-4d8f-b3c1-7f04e68a9d22')
const RogueHuntToughnessUUID = UUID.fromString('6d4a9e21-8b70-4c35-a1f2-3e59d80c7b46')
const RogueHuntSpeedUUID = UUID.fromString('9f18c4e7-2d53-4a6b-b90e-5c71a84f0d38')

/**
 * @typedef {{interval: number, count: number, pool: WeightRandomModel,
 *     health: number, attack: number, armor?: number, toughness?: number, speed?: number}} HuntIncenseSpec
 */

/**
 * @param {string} id
 * @param {HuntIncenseSpec} spec
 */
function RegistryHuntIncense(id, spec) {
    const fastInterval = Math.ceil(spec.interval * 0.8)
    RegistryCuriosStrategy(new CuriosStrategyModel(id)
        .addStrategy('player_tick', (data, event) => {
            let player = event.player
            if (player.age % (spec.interval * 20) != 0 && player.age % (fastInterval * 20) != 0) return
            if (player.level.dimension != ROGUE_HUNT_DIM || !IsLiveHunter(player)) return
            let pendant = GetHuntPendant(player)
            if (player.x * player.x + player.z * player.z < 64 * 64) return
            let tide = pendant.route ? HuntCurrentRound(player, pendant) : null
            let interval = tide && tide.getString('mode') == 'crowd' ? fastInterval : spec.interval
            if (player.age % (interval * 20) == 0) SpawnHuntWave(player, spec, pendant, tide, interval)
        }))
}

/**
 * @param {Internal.ServerPlayer} player
 * @returns {boolean}
 */
function IsLiveHunter(player) {
    return $Hunt.isActive(player)
}

/**
 * @param {Internal.ServerPlayer} player
 * @param {string} slotName
 * @returns {Internal.ItemStack}
 */
function HuntEquipped(player, slotName) {
    let cap = GetCuriosInventoryCap(player)
    let slot = cap && cap.getCurios().get(slotName)
    return slot && slot.getSlots() > 0 ? slot.getStacks().getStackInSlot(0) : Item.empty
}

/**
 * @param {Internal.ItemStack} stack
 * @param {$CuriosEventIdType} eventId
 * @param {object} data
 * @param {Internal.LivingEntity} entity
 */
function RunHuntCurio(stack, eventId, data, entity) {
    const model = CuriosStrategyMap[stack.id]
    const handlers = model && model.strategyMap[eventId]
    if (!handlers) return
    handlers.forEach(handler => handler.getFunc()(data, entity, stack))
}

/**
 * @param {Internal.ServerPlayer} player
 * @param {HuntIncenseSpec} spec
 * @param {ReturnType<typeof GetHuntPendant>} pendant
 * @param {Internal.CompoundTag | null} tide
 * @param {number} interval
 */
function SpawnHuntWave(player, spec, pendant, tide, interval) {
    const tracker = pendant.route == 'headhunter' ? pendant.stack : Item.empty
    const issued = tide ? tide.getLong('delivered') : 0
    const pending = tide && pendant.route == 'headhunter' && tide.getLong('total') >= (issued + 1) * HuntTideNodeUnits
    const leader = pending && issued % 3 == 2
    const site = String($HuntPavilion.huntSiteWithin(player.level, player.blockPosition(), 24))
    let giant = site == 'ribs' && Math.random() < 0.5
    const shoal = site == 'wreck' && spec.count >= 4 && spec.count < 8
    $HuntField.lure(player, tracker, interval, shoal ? spec.count + 1 : spec.count,
        () => {
            // 只有追加猎物成功入场，原接口才会推进 delivered。
            if (leader && tide.getLong('delivered') == issued) {
                let type = HuntRoundFocus(tide, 'headhunter', Math.floor(issued / 3))
                return player.level.createEntity(/** @type {Special.EntityType} */ ('minecraft:' + type))
            }
            return player.level.createEntity(spec.pool.getWeightRandomObj())
        },
        (mob, rank) => {
            let follow = mob.getAttribute('minecraft:generic.follow_range')
            if (follow) follow.addPermanentModifier(new $AttributeModifier(RogueHuntFollowUUID, 'RogueHuntFollow', 32, 'addition'))
            if (rank > 0) ApplyRogueHuntMobAttributes(mob, rank, spec)
            let heavy = giant && (!pending || tide.getLong('delivered') != issued)
            if (heavy || (tide && tide.getString('mode') == 'tough')) {
                let health = mob.getAttribute('minecraft:generic.max_health')
                if (!health) return
                health.setBaseValue(health.getBaseValue() * (heavy ? 2 : 1.25))
                mob.persistentData.putBoolean('HuntTough', true)
                if (heavy) {
                    giant = false
                    mob.setGlowing(true)
                }
            }
        })
    if (leader && tide.getLong('delivered') != issued) HuntQueuedFocus(tide, 'headhunter')
}

/**
 * @param {Internal.ServerPlayer} player
 * @param {Internal.Mob} mob
 * @param {Internal.CompoundTag} tag
 * @param {boolean} rapid
 */
function HuntAward(player, mob, tag, rapid) {
    const pendant = GetHuntPendant(player)
    const rank = tag.getInt('rogue_hunt_rank')
    const gain = tag.getInt('tideGain')
    let extra = mob.persistentData.getBoolean('HuntTough') ? 2 : 0
    if (pendant.route && gain > 0) {
        let tide = HuntCurrentRound(player, pendant)
        if (!extra && tide.getString('mode') == 'pay') extra = 1
        let before = $HuntField.tideCharge(pendant.stack)
        let node = $HuntField.advanceTide(pendant.stack, tag)
        let bag = 0
        let half = HuntTideNodeUnits / 2
        let nextBag = Math.floor((before + half) / HuntTideNodeUnits)
        if (nextBag * HuntTideNodeUnits + half <= before + gain) bag = nextBag % 3 + 1
        // 单击跨轮时，末节点按旧轮结算，越过的首袋按新轮结算。
        if (bag && nextBag < 3) {
            let count = nextBag == 2 && tide.getString('mode') == 'bags' ? 2 : 1
            HuntGiveReward(player, String(tide.getString('slot' + nextBag)), count)
        }
        if (node && pendant.onNode) pendant.onNode(player, node, tide)
        if (node == 3) HuntRollRound(player, tide, pendant.route)
        if (bag && nextBag == 3) HuntGiveReward(player, String(tide.getString('slot0')))
        if (pendant.encounter) pendant.encounter(player, pendant.stack)
        HuntSyncTide(player, node, bag)
    }
    const baseValue = Math.floor(Math.max(0, HuntJarValue(mob, HuntEquipped(player, 'savings_jar'), rank)))
    const value = 1 + baseValue + extra
    ConvertMoneyIntoCoinItemList(CoinList, value).forEach(stack => $HuntField.grant(player, stack))
    const stage = tag.getInt('tideEvent')
    if (stage == 3) {
        let category = RandomGet(HuntOrganCategories())
        if (category) $HuntField.grant(player, Item.of(/** @type {Special.Item} */ ('kubejs:' + category + '_organ_bag')))
    }
    if (rank > 0) {
        let bonus = stage > 0 ? 25 : 0
        let count = stage == 3 ? 2 : 1
        if (rapid && Math.random() * 100 < 25 + bonus) {
            $HuntField.grant(player, Item.of('kubejs:swarm_specimen', count))
        }
        // 按强化后的生命上限计算，猎首追加目标的加成在基础封顶后再结算。
        let health = mob.maxHealth
        let referenceHealth = 20 + 8 * rank + 2 * rank * rank
        if (health >= 60 && Math.random() * 100 < Math.min(64, Math.pow(health / referenceHealth, 2)) + bonus) {
            $HuntField.grant(player, Item.of('kubejs:heavy_specimen', count))
        }
    }
    if (Math.random() < MUTATED_SAVINGS_JAR_DROP_CHANCE) $HuntField.grant(player, CreateMutatedSavingsJar())
}

$HuntField.register(HuntAward)

/** @type {Record<string, string>} */
const HuntTideSent = {}

/**
 * @param {Internal.ServerPlayer} player
 * @param {number} [node]
 * @param {number} [bag]
 */
function HuntSyncTide(player, node, bag) {
    const key = String(player.uuid)
    let route = ''
    let units = -1
    let state = ''
    const packet = new $CompoundTag()
    if (String(player.level.dimension) == ROGUE_HUNT_DIM && IsLiveHunter(player)) {
        let pendant = GetHuntPendant(player)
        route = pendant.route
        if (route) {
            units = $HuntField.tideCharge(pendant.stack)
            let tide = HuntCurrentRound(player, pendant)
            for (let field of ['mode', 'slot0', 'slot1', 'slot2', 'focus', 'site']) {
                let value = String(tide.getString(field))
                packet.putString(field, value)
                state += ':' + value
            }
        }
    }
    state = route + ':' + units + state
    if (HuntTideSent[key] == state && !node && !bag) return
    HuntTideSent[key] = state
    packet.putString('route', route)
    packet.putInt('units', units)
    packet.putInt('node', node || 0)
    packet.putInt('bag', bag || 0)
    player.sendData('hunt_tide', packet)
}

/** @param {Internal.ServerPlayer} player */
function RefreshHuntTide(player) {
    player.server.scheduleInTicks(1, () => {
        if (!player.isRemoved()) HuntSyncTide(player)
    })
}

PlayerEvents.loggedIn(event => {
    HuntResumeTideEffects(event.player)
    RefreshHuntTide(event.player)
})
NativeEvents.onEvent($EventPriority.NORMAL, false, $HuntDimensionEvent, event => {
    if (String(event.getFrom().location()) == ROGUE_HUNT_DIM) HuntEndTideEffects(event.entity)
    RefreshHuntTide(event.entity)
})
NativeEvents.onEvent($EventPriority.NORMAL, false, $CurioChangeEvent, event => {
    let player = event.entity
    if (event.getIdentifier() == 'necklace' && player.isPlayer() && !player.level.isClientSide() && player.level.dimension == ROGUE_HUNT_DIM) {
        RefreshHuntTide(player)
    }
})

PlayerEvents.loggedOut(event => {
    let player = event.player
    if (String(player.level.dimension) == ROGUE_HUNT_DIM) {
        player.persistentData.putLong('hunt_tide_paused', player.level.time)
    }
    delete HuntTideSent[String(player.uuid)]
})

/**
 * @param {Internal.Mob} mob
 * @param {number} rank
 * @param {HuntIncenseSpec} spec
 */
function ApplyRogueHuntMobAttributes(mob, rank, spec) {
    let healthAttr = mob.getAttribute('minecraft:generic.max_health')
    if (healthAttr && spec.health) {
        healthAttr.addPermanentModifier(new $AttributeModifier(RogueHuntHealthUUID, 'RogueHuntHealth', rank * (2 + rank * 0.5) * spec.health, 'multiply_base'))
    }
    if (spec.attack) {
        let attackAttr = mob.getAttribute('minecraft:generic.attack_damage')
        if (attackAttr) attackAttr.addPermanentModifier(new $AttributeModifier(RogueHuntAttackUUID, 'RogueHuntAttack', rank * 2 * spec.attack, 'multiply_base'))
    }
    if (spec.armor) {
        let armorAttr = mob.getAttribute('minecraft:generic.armor')
        if (armorAttr) armorAttr.addPermanentModifier(new $AttributeModifier(RogueHuntArmorUUID, 'RogueHuntArmor', rank * spec.armor, 'addition'))
    }
    if (spec.toughness) {
        let toughnessAttr = mob.getAttribute('minecraft:generic.armor_toughness')
        if (toughnessAttr) toughnessAttr.addPermanentModifier(new $AttributeModifier(RogueHuntToughnessUUID, 'RogueHuntToughness', rank * spec.toughness, 'addition'))
    }
    if (spec.speed) {
        let speedAttr = mob.getAttribute('minecraft:generic.movement_speed')
        if (speedAttr) speedAttr.addPermanentModifier(new $AttributeModifier(RogueHuntSpeedUUID, 'RogueHuntSpeed', rank * spec.speed, 'multiply_base'))
    }
}
