// priority: 999

const OrganEntityDamageAfterEvent = new OrganEventModel('entity_damage_after')
const TetraEntityDamageAfterEvent = new TetraEffectEventModel('entity_damage_after')

/**
 * @param {Internal.DamageAfterEventJS} event
 * @param {Object} customData
 */
function EntityDamageAfter(event, customData) {
    const attacker = event.source.actual
    OrganEntityDamageAfterEvent.run(attacker, customData, [event])
    TetraEntityDamageAfterEvent.run(attacker, customData, [event])
}
