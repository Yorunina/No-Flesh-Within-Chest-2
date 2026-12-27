// priority: 600
const MUTATED_SAVINGS_JAR_DROP_CHANCE = 0.02

/**
 * @returns {Internal.ItemStack}
 */
function CreateMutatedSavingsJar() {
    let item = Item.of('kubejs:mutated_savings_jar')
    item.getOrCreateTag().put('savings_jar', MutatedSavingsJarCardToNbt(GenerateMutatedSavingsJarCard()))
    return item
}

/**
 * @returns {{terms: typeof SavingsJarTerms}}
 */
function GenerateMutatedSavingsJarCard() {
    const pool = SavingsJarTerms.slice()
    const picked = [pool.splice(Math.floor(Math.random() * pool.length), 1)[0]]
    if (Math.random() >= 0.5) picked.push(pool[Math.floor(Math.random() * pool.length)])
    return {
        terms: picked.map(term => {
            let ratio = (0.8 + Math.random() * 0.4) / picked.length
            return {
                stat: term.stat,
                rand: term.rand * ratio,
                randPower: term.randPower,
                constant: term.constant * ratio,
                constPower: term.constPower,
                toughness: term.toughness,
                rankFloor: term.rankFloor
            }
        })
    }
}

/**
 * @param {{terms: typeof SavingsJarTerms}} card
 * @returns {Internal.CompoundTag}
 */
function MutatedSavingsJarCardToNbt(card) {
    let nbt = new $CompoundTag()
    let terms = new $ListTag()
    card.terms.forEach(term => {
        let tag = new $CompoundTag()
        tag.putString('stat', term.stat)
        tag.putFloat('rand', term.rand)
        tag.putFloat('randPower', term.randPower)
        tag.putFloat('constant', term.constant)
        tag.putFloat('constPower', term.constPower)
        tag.putBoolean('toughness', term.toughness)
        tag.putBoolean('rankFloor', term.rankFloor)
        terms.add(tag)
    })
    nbt.put('terms', terms)
    return nbt
}

/**
 * @param {Internal.CompoundTag} nbt
 * @returns {{terms: typeof SavingsJarTerms}}
 */
function MutatedSavingsJarCardFromNbt(nbt) {
    /** @type {{terms: typeof SavingsJarTerms}} */
    let card = { terms: [] }
    let terms = nbt.getList('terms', 10)
    for (let i = 0; i < terms.size(); i++) {
        let tag = terms.getCompound(i)
        card.terms.push({
            stat: tag.getString('stat'),
            rand: tag.getFloat('rand'),
            randPower: tag.getFloat('randPower'),
            constant: tag.getFloat('constant'),
            constPower: tag.getFloat('constPower'),
            toughness: tag.getBoolean('toughness'),
            rankFloor: tag.getBoolean('rankFloor')
        })
    }
    return card
}
