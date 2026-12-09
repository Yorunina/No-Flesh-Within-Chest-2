// priority: 500

/**
 * @param {Internal.Level} level
 * @param {number} px
 * @param {number} py
 * @param {number} pz
 * @param {number} radius
 */
function SlamGroundParticlesAt(level, px, py, pz, radius) {
    if (level.isClientSide()) return
    let bpoClass = $BlockParticleOption
    let typesClass = $ParticleTypes

    let sl = level
    let sampleY = Math.floor(py) - 1
    let colCache = new Map()
    let colOption = (bx, bz) => {
        let key = bx + ',' + bz
        let opt = colCache.get(key)
        if (!opt) {
            let st = sl.getBlockState(new $BlockPos(bx, sampleY, bz))
            opt = new bpoClass(typesClass.BLOCK, st)
            colCache.set(key, opt)
        }
        return opt
    }
    let count = Math.floor(Math.PI * radius * radius)
    for (let pass = 0; pass < 8; pass++) {
        for (let i = 0; i < count; i++) {
            let angle = Math.random() * 2 * Math.PI
            let dist = Math.sqrt(Math.random()) * radius
            let sx = px + Math.cos(angle) * dist
            let sz = pz + Math.sin(angle) * dist
            sl.sendParticles(colOption(Math.floor(sx), Math.floor(sz)),
                sx, py, sz, 1, 0, 0, 0, 0)
        }
    }
}

/**
 * @param {Internal.LivingEntity} target
 * @param {number} radius
 */
function SlamGroundParticles(target, radius) {
    SlamGroundParticlesAt(target.level, target.getX(), target.getY() + 0.25, target.getZ(), radius)
}

/**
 * 对砸地范围内的目标结算与原版横扫类似的玩家攻击溅射。
 * @param {Internal.Player} player
 * @param {Internal.LivingEntity[]} victims
 * @param {number} splashAmount
 */
function SlamDealSplash(player, victims, splashAmount) {
    let splashSource = player.damageSources().playerAttack(player)
    let kbBonus = $EnchantmentHelper.getKnockbackBonus(player)
    for (let i = 0; i < victims.length; i++) {
        let victim = victims[i]
        if (!victim.isAlive()) continue
        victim.attack(splashSource, splashAmount)
        if (kbBonus > 0) {
            victim.knockback(kbBonus * 0.5,
                player.x - victim.x, player.z - victim.z)
        }
    }
}

/**
 * @param {Object} customData
 * @param {Internal.HurtEnemyEventJS} event
 * @param {{stack: Internal.ItemStack, level: number, efficiency: number}} effectSource
 */
function SlamItemHurtEnemy(customData, event, effectSource) {
    let player = event.attacker
    if (!player.isPlayer() || !IsFullChargeAttck(player) || !player.onGround() || player.isSprinting()) return
    if (!event.stack.equals(effectSource.stack)) return

    if (effectSource.level <= 0 || effectSource.efficiency <= 0) return

    let target = event.target
    let splashAmount = player.getAttribute('minecraft:generic.attack_damage').getValue() * effectSource.level / 100
    if (splashAmount <= 0) return

    let level = target.level
    let center = target.position()

    SlamGroundParticles(target, effectSource.efficiency)

    level.playSound(null, target.getX(), target.getY(), target.getZ(),
        'minecraft:entity.zombie.attack_iron_door', target.getSoundSource(), 1, 1)

    let victims = GetLivingWithinRadiusVec3d(level, center, effectSource.efficiency,
        (lvl, e) => e != target && e != player)
    if (victims.length == 0) return

    SlamDealSplash(player, victims, splashAmount)
}

/**
 * @param {Object} customData
 * @param {Internal.BlockLeftClickedEventJS} event
 * @param {{stack: Internal.ItemStack, level: number, efficiency: number}} effectSource
 */
function SlamBlockLeftClicked(customData, event, effectSource) {
    let player = event.player
    if (!player) return
    let stack = effectSource.stack
    if (!stack || stack.isEmpty() || !TetraJSUtils.isModularItem(stack.getItem())) return
    let slamLv = effectSource.level
    let slamEff = effectSource.efficiency
    if (slamLv <= 0 || slamEff <= 0) return
    if (stack.getItem().getEffectLevel(stack, 'kubejs:trueslam') < 1) return
    if (!IsFullChargeAttck(player)) return

    let block = event.block
    let level = player.level
    let cx = block.x + 0.5, cy = block.y + 1.25, cz = block.z + 0.5
    let base = player.getAttribute('minecraft:generic.attack_damage').getValue()
    let splash = base * slamLv / 100
    if (splash <= 0) return

    SlamGroundParticlesAt(level, cx, cy, cz, slamEff)
    level.playSound(null, cx, cy, cz,
        'minecraft:entity.zombie.attack_iron_door', player.getSoundSource(), 1, 1)

    stack.getItem().applyDamage(1, stack, player)

    let center = new $Vec3(cx, cy, cz)
    let victims = GetLivingWithinRadiusVec3d(level, center, slamEff,
        (lvl, e) => e != player)
    if (victims.length == 0) return

    SlamDealSplash(player, victims, splash)
}

RegistryTetraEffectStrategy(
    new TetraEffectStrategyModel('kubejs:slam')
        .addOnlyStrategy('item_hurt_enemy', SlamItemHurtEnemy, ['mainhand'])
        .addOnlyStrategy('block_left_clicked', SlamBlockLeftClicked, ['mainhand'])
)
