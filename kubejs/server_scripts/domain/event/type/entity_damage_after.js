// priority: 999

const OrganEntityDamageAfterEvent = new OrganEventModel('entity_damage_after')
const TetraEntityDamageAfterEvent = new TetraEffectEventModel('entity_damage_after')

/**
 * @param {Internal.DamageAfterEventJS} event
 * @param {Object} customData
 */
function EntityDamageAfter(event, customData) {
    OrganEntityDamageAfterEvent.run(event.source.actual, customData, [event])
    TetraEntityDamageAfterEvent.run(event.source.actual, customData, [event])
}
