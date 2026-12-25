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
    RegistryCuriosStrategy(new CuriosStrategyModel(id)
        .addStrategy('player_tick', (data, event) => {
            let player = event.player
            if (player.age % (spec.interval * 20) == 0 && player.level.dimension == ROGUE_HUNT_DIM) {
                SpawnHuntWave(player, spec)
            }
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
 */
function SpawnHuntWave(player, spec) {
    const pendant = GetHuntPendant(player)
    const tracker = pendant.route == 'headhunter' ? pendant.stack : Item.empty
    $HuntField.lure(player, tracker, spec.interval, spec.count,
        () => player.level.createEntity(spec.pool.getWeightRandomObj()),
        (mob, rank) => {
            let follow = mob.getAttribute('minecraft:generic.follow_range')
            if (follow) follow.addPermanentModifier(new $AttributeModifier(RogueHuntFollowUUID, 'RogueHuntFollow', 32, 'addition'))
            if (rank > 0) ApplyRogueHuntMobAttributes(mob, rank, spec)
        })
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
    if (pendant.route && gain > 0) {
        let before = $HuntField.tideCharge(pendant.stack)
        let node = $HuntField.advanceTide(pendant.stack, tag)
        let bag = 0
        let half = HuntTideNodeUnits / 2
        // 用回卷前的进度判断，最后一个徽章与下一轮的首袋可同时跨过。
        let nextBag = Math.floor((before + half) / HuntTideNodeUnits)
        if (nextBag * HuntTideNodeUnits + half <= before + gain) {
            HuntGiveTideBag(player)
            bag = nextBag % 3 + 1
        }
        if (node && pendant.onNode) pendant.onNode(player)
        if (pendant.encounter) pendant.encounter(player, pendant.stack)
        HuntSyncTide(player, node, bag)
    }
    const baseValue = Math.floor(Math.max(0, HuntJarValue(mob, HuntEquipped(player, 'savings_jar'), rank)))
    const value = 1 + baseValue
    ConvertMoneyIntoCoinItemList(CoinList, value).forEach(stack => $HuntField.grant(player, stack))
    if (rank > 0) {
        let stage = tag.getInt('tideEvent')
        let bonus = stage > 0 ? 25 : 0
        let count = stage == 3 ? 2 : 1
        if (stage == 3) {
            let category = RandomGet(HuntOrganCategories())
            if (category) $HuntField.grant(player, Item.of('kubejs:' + category + '_organ_bag'))
        }
        if (rapid && Math.random() * 100 < 25 + bonus) {
            $HuntField.grant(player, Item.of('kubejs:swarm_specimen', count))
        }
        // 按强化后的生命上限计算，猎首追加目标的加成在基础封顶后再结算。
        const health = mob.maxHealth
        if (health >= 60 && Math.random() * 100 < Math.min(30, 10 + (health - 60) / 4) + bonus) {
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
    if (String(player.level.dimension) == ROGUE_HUNT_DIM && IsLiveHunter(player)) {
        let pendant = GetHuntPendant(player)
        route = pendant.route
        if (route) units = $HuntField.tideCharge(pendant.stack)
    }
    const state = route + ':' + units
    if (HuntTideSent[key] == state && !node && !bag) return
    HuntTideSent[key] = state
    const packet = new $CompoundTag()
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

PlayerEvents.loggedIn(event => RefreshHuntTide(event.player))
NativeEvents.onEvent($EventPriority.NORMAL, false, $HuntDimensionEvent, event => {
    RefreshHuntTide(event.entity)
})
NativeEvents.onEvent($EventPriority.NORMAL, false, $CurioChangeEvent, event => {
    let player = event.entity
    if (event.getIdentifier() == 'necklace' && player.isPlayer() && !player.level.isClientSide() && player.level.dimension == ROGUE_HUNT_DIM) {
        RefreshHuntTide(player)
    }
})

PlayerEvents.loggedOut(event => {
    delete HuntTideSent[String(event.player.uuid)]
})

/**
 * @param {Internal.Mob} mob
 * @param {number} rank
 * @param {HuntIncenseSpec} spec
 */
function ApplyRogueHuntMobAttributes(mob, rank, spec) {
    let healthAttr = mob.getAttribute('minecraft:generic.max_health')
    if (healthAttr && spec.health) {
        healthAttr.addPermanentModifier(new $AttributeModifier(RogueHuntHealthUUID, 'RogueHuntHealth', rank * spec.health, 'multiply_base'))
    }
    if (spec.attack) {
        let attackAttr = mob.getAttribute('minecraft:generic.attack_damage')
        if (attackAttr) attackAttr.addPermanentModifier(new $AttributeModifier(RogueHuntAttackUUID, 'RogueHuntAttack', rank * spec.attack, 'multiply_base'))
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
