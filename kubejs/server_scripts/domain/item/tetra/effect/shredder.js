// priority: 500

/**
 * @param {Object} customData
 * @param {Internal.DamageTypeConversionEventJS} event
 * @param {TetraEffectSource} effectSource
 */
function ShredderDamageTypeConversion(customData, event, effectSource) {
    const attacker = event.attacker
    if (!attacker || attacker.equals(event.target) || event.source.is($DamageTypes.THORNS)) return
    if (effectSource.level <= 0 || !TetraAttackFullCharge(attacker)) return
    event.setDamageType(TETRA_SHREDDER_ID)
}

/**
 * @param {Object} customData
 * @param {Internal.DamageAfterEventJS} event
 * @param {TetraEffectSource} effectSource
 */
function ShredderEntityDamageAfter(customData, event, effectSource) {
    const target = event.entity
    if (!event.source.is(TETRA_SHREDDER) || !target.isAlive()) return
    const damagePerLevel = event.healthLost * effectSource.level / 100
    if (damagePerLevel <= 0) return

    const bleeding = target.getEffect('tetra:bleeding')
    const corrosive = target.getEffect('biomancy:corrosive')
    if (bleeding) {
        target.attack(MAADamageSources.create(target.level, 'tetra:bleeding'), damagePerLevel * (bleeding.getAmplifier() + 1))
    }
    if (corrosive && target.isAlive()) {
        target.attack(MAADamageSources.create(target.level, 'biomancy:corrosive_acid'), damagePerLevel * (corrosive.getAmplifier() + 1))
    }
}

RegistryTetraEffectStrategy(
    new TetraEffectStrategyModel('kubejs:shredder')
        .addOnlyStrategy('entity_damage_type_conversion', ShredderDamageTypeConversion, ['mainhand'])
        .addOnlyStrategy('entity_damage_after', ShredderEntityDamageAfter, ['mainhand'])
)
