// priority: 800
/**
 * @param {Internal.LivingEntity} entity
 * @param {Internal.Attribute_} attributeId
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

const SavingsJarTerms = [
    { stat: 'rank', rand: 1, randPower: 1.5, constant: 1, constPower: 1, toughness: false, rankFloor: true },
    { stat: 'health', rand: 0.08, randPower: 0.75, constant: 0.08, constPower: 0.75, toughness: false, rankFloor: false },
    { stat: 'armor', rand: 0.4, randPower: 1, constant: 0.7, constPower: 1, toughness: true, rankFloor: false },
    { stat: 'attack', rand: 0.25, randPower: 1.5, constant: 0.25, constPower: 1, toughness: false, rankFloor: false }
]

/**
 * @param {typeof SavingsJarTerms[number]} term
 * @param {Internal.Mob} mob
 * @param {number} rank
 */
function EvaluateSavingsJarTerm(term, mob, rank) {
    const stat = term.stat == 'rank' ? rank : GetSavingsJarStat(mob, term.stat)
    const base = term.rankFloor ? Math.max(stat, 1) : Math.pow(stat, term.constPower)
    const factor = term.toughness ? 1 + GetSavingsJarStat(mob, 'toughness') / 4 : 1
    return term.constant * base + Math.random() * term.rand * Math.pow(stat, term.randPower) * factor
}

/**
 * @param {string} id
 * @param {function(Internal.Mob, Internal.ItemStack, number): number} compute
 */
function RegistryHuntSavingsJar(id, compute) {
    /** @type {(data: {rank: number, value: number}, mob: Internal.Mob, jar: Internal.ItemStack) => void} */
    const settle = (data, mob, jar) => {
        data.value = compute(mob, jar, data.rank)
    }
    RegistryCuriosStrategy(new CuriosStrategyModel(id).addStrategy('hunt_jar', settle, 0))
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

SavingsJarTerms.forEach(term => {
    RegistryHuntSavingsJar('kubejs:' + term.stat + '_savings_jar', (mob, jar, rank) => {
        const value = EvaluateSavingsJarTerm(term, mob, rank)
        return term.rankFloor ? Math.ceil(value) : value
    })
})

RegistryHuntSavingsJar('kubejs:mutated_savings_jar', (mob, jar, rank) => {
    if (!jar.hasNBT()) return 0
    const card = MutatedSavingsJarCardFromNbt(jar.nbt.getCompound('savings_jar'))
    let value = 0
    card.terms.forEach(term => {
        value += EvaluateSavingsJarTerm(term, mob, rank)
    })
    return value
})
