// priority: 999
const OrganDamageTypeConversionEvent = new OrganEventModel('entity_damage_type_conversion')
const TetraDamageTypeConversionEvent = new TetraEffectEventModel('entity_damage_type_conversion')

/** @param {Internal.DamageTypeConversionEventJS} event */
function EntityDamageTypeConversion(event) {
    if (event.isDamageTypeSelected()) return
    const attacker = event.attacker
    const direct = event.source.immediate
    const thrown = direct instanceof $TetraThrownModularItemEntity
    const customData = {}
    if (attacker && attacker.isLiving()) OrganDamageTypeConversionEvent.run(attacker, customData, [event], true)
    if (event.isDamageTypeSelected()) return
    if (thrown || (attacker && attacker.isLiving())) {
        TetraDamageTypeConversionEvent.run(thrown ? direct : attacker, customData, [event], true)
    }
}