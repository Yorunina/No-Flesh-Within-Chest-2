// priority: 800
/**
 * @param {Internal.LivingEntity} entity
 * @param {string} attributeId
 * @returns {number}
 */
function GetSavingsJarAttributeValue(entity, attributeId) {
    let attr = entity.getAttribute(attributeId)
    return attr ? attr.getValue() : 0
}

/**
 * @param {Internal.LivingEntity} entity
 * @param {string} stat
 * @returns {number}
 */
function GetSavingsJarStat(entity, stat) {
    switch (stat) {
        case 'health':
            return entity.maxHealth
        case 'armor':
            return GetSavingsJarAttributeValue(entity, 'minecraft:generic.armor')
        case 'toughness':
            return GetSavingsJarAttributeValue(entity, 'minecraft:generic.armor_toughness')
        case 'attack':
            return GetSavingsJarAttributeValue(entity, 'minecraft:generic.attack_damage')
        default:
            return 0
    }
}

/**
 * @param {Internal.LivingEntity} entity
 * @param {number} rank
 * @returns {object}
 */
function GetSavingsJarStatMap(entity, rank) {
    return {
        rank: rank,
        health: GetSavingsJarStat(entity, 'health'),
        armor: GetSavingsJarStat(entity, 'armor'),
        toughness: GetSavingsJarStat(entity, 'toughness'),
        attack: GetSavingsJarStat(entity, 'attack')
    }
}

/**
 * @param {string} id
 * @param {function(Internal.Mob, Internal.ItemStack, number): number} compute
 */
function RegistryHuntSavingsJar(id, compute) {
    RegistryCuriosStrategy(new CuriosStrategyModel(id)
        .addStrategy('hunt_jar', (data, mob, jar) => {
            data.value = compute(mob, jar, data.rank)
        }))
}

/**
 * @param {Internal.Mob} mob
 * @param {Internal.ItemStack} jar
 * @param {number} rank
 * @returns {number}
 */
function HuntJarValue(mob, jar, rank) {
    const data = { rank: rank, value: 0 }
    RunHuntCurio(jar, 'hunt_jar', data, mob)
    return data.value
}

RegistryHuntSavingsJar('kubejs:rank_savings_jar', (mob, jar, rank) => {
    return Math.ceil(Math.random() * Math.pow(rank, 1.5) + Math.max(rank, 1))
})

RegistryHuntSavingsJar('kubejs:health_savings_jar', mob => {
    const health = GetSavingsJarStat(mob, 'health')
    return Math.random() * health / 20 + health / 100
})

RegistryHuntSavingsJar('kubejs:armor_savings_jar', mob => {
    const armor = GetSavingsJarStat(mob, 'armor')
    return Math.random() * armor * (1 + GetSavingsJarStat(mob, 'toughness') / 4) + armor
})

RegistryHuntSavingsJar('kubejs:attack_savings_jar', mob => {
    const attack = GetSavingsJarStat(mob, 'attack')
    return Math.random() * attack * 5 + attack
})

RegistryHuntSavingsJar('kubejs:mutated_savings_jar', (mob, jar, rank) => {
    if (!jar.hasNBT()) return 0
    const card = MutatedSavingsJarCardFromNbt(jar.nbt.getCompound('savings_jar'))
    const stats = GetSavingsJarStatMap(mob, rank)
    let value = 0
    card.terms.forEach(term => {
        value += EvaluateMutatedSavingsJarTerm(term, stats, Math.random())
    })
    return value
})
