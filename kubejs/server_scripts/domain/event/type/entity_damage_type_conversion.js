// priority: 999
const TetraEntityDamageTypeConversionEvent = new TetraDamageTypeConversionEventModel('entity_damage_type_conversion')

/** @param {Internal.DamageTypeConversionEventJS} event */
function EntityDamageTypeConversion(event) {
    const immediate = event.source.immediate
    const sourceEntity = immediate instanceof $Projectile ? immediate : event.attacker
    TetraEntityDamageTypeConversionEvent.run(sourceEntity, {}, [event])
}
