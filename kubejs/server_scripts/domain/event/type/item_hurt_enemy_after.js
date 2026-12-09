// priority: 999
const TetraItemHurtEnemyAfterEvent = new TetraEffectEventModel('item_hurt_enemy_after')

TetraJSEvents.hurtEnemyAfter(/** @param {Internal.HurtEnemyAfterEventJS} event */ event => {
    if (!event.attacker || !event.target || event.attacker.equals(event.target)) return
    if (!event.stack || event.stack.isEmpty()) return
    let customData = {}
    TetraItemHurtEnemyAfterEvent.run(event.attacker, customData, [event])
})
