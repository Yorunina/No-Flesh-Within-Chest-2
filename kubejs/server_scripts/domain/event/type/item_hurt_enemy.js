// priority: 999
const TetraItemHurtEnemyEvent = new TetraEffectEventModel('item_hurt_enemy')

TetraJSEvents.hurtEnemy(/** @param {Internal.HurtEnemyEventJS} event */ event => {
    if (!event.attacker || !event.target || event.attacker.equals(event.target)) return
    if (!event.stack || event.stack.isEmpty()) return
    let customData = {}
    TetraItemHurtEnemyEvent.run(event.attacker, customData, [event])
})
