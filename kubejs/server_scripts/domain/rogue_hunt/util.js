// priority: 1500

const ROGUE_HUNT_DIM = 'kubejs:rogue_hunt'
const ROGUE_HUNT_PLAYER_TYPE = 'rogue_hunt'
const HuntDropConfig = /** @type {typeof global & {HuntPressDrops: Record<string, {crystal: number, material?: string, chance?: number}>}} */ (global)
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
            if (player.age % (spec.interval * 20) != 0) return
            if (player.level.dimension != ROGUE_HUNT_DIM || !IsLiveHunter(player)) return
            if (player.x * player.x + player.z * player.z < 64 * 64) return
            SpawnHuntWave(player, id, spec)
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
 * @param {string} incense
 * @param {HuntIncenseSpec} spec
 */
function SpawnHuntWave(player, incense, spec) {
    const site = String($HuntPavilion.huntSiteWithin(player.level, player.blockPosition(), 24))
    let giant = site == 'ribs' && Math.random() < 0.5
    const shoal = site == 'wreck' && spec.count >= 4 && spec.count < 8
    $HuntField.lure(player, spec.interval, shoal ? spec.count + 1 : spec.count,
        () => player.level.createEntity(spec.pool.getWeightRandomObj()),
        (mob, rank) => {
            let follow = mob.getAttribute('minecraft:generic.follow_range')
            if (follow) follow.addPermanentModifier(new $AttributeModifier(RogueHuntFollowUUID, 'RogueHuntFollow', 32, 'addition'))
            if (rank > 0) ApplyRogueHuntMobAttributes(mob, rank, spec)
            if (giant) {
                let health = mob.getAttribute('minecraft:generic.max_health')
                if (!health) return
                health.setBaseValue(health.getBaseValue() * 2)
                mob.persistentData.putBoolean('HuntTough', true)
                mob.persistentData.putString('HuntIncense', incense)
                giant = false
                mob.setGlowing(true)
            }
        })
}

/**
 * @param {Internal.ServerPlayer} player
 * @param {Internal.Mob} mob
 * @param {Internal.CompoundTag} tag
 */
function HuntAward(player, mob, tag) {
    const pendant = GetHuntPendant(player)
    const rank = tag.getInt('rogue_hunt_rank')
    const gain = tag.getInt('tideGain')
    let tough = mob.persistentData.getBoolean('HuntTough')
    if (pendant.route && gain > 0) {
        let before = $HuntField.tideCharge(pendant.stack)
        HuntAdvance(player, pendant, tag)
        let first = Math.floor(before / 600) + 1
        let last = Math.floor((before + gain) / 600)
        let node = 0
        let bag = 0
        for (let step = first; step <= last; step++) {
            if (step % 2) bag = (step % 6 + 1) / 2
            else node = step / 2
        }
        HuntSyncTide(player, node, bag)
    }
    HuntDropPendant(player, rank, gain)
    const baseValue = Math.floor(Math.max(0, HuntJarValue(mob, HuntEquipped(player, 'savings_jar'), rank)))
    let value = 1 + baseValue + (tough ? 2 : 0)
    ConvertMoneyIntoCoinItemList(CoinList, value).forEach(stack => $HuntField.grant(player, stack))
    if (Math.random() < MUTATED_SAVINGS_JAR_DROP_CHANCE) $HuntField.grant(player, CreateMutatedSavingsJar())
    if (!tough) return
    let drop = HuntDropConfig.HuntPressDrops[String(mob.persistentData.getString('HuntIncense'))]
    if (!drop) return
    if (Math.random() < drop.crystal / 100) $HuntField.grant(player, Item.of(/** @type {Special.Item} */ ('kubejs:rift_crystal'), 2))
    if (drop.material && drop.chance && Math.random() < drop.chance / 100) $HuntField.grant(player, Item.of(/** @type {Special.Item} */ ('kubejs:' + drop.material)))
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
            let tide = HuntCurrentRound(pendant)
            for (let field of ['slot0', 'slot1', 'slot2', 'slot3', 'slot4', 'slot5', 'focus']) {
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
    let player = event.player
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
