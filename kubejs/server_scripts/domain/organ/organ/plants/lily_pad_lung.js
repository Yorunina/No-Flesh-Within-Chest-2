// priority: 500
RegistryOrgan('kubejs:lily_pad_lung').setRank(3)
    .addScore('chestcavity:breath_capacity', 0.5)
    .addScore('chestcavity:breath_recovery', 1)
    .addScore('kubejs:photosynthesis', 0.5)

/**
 * @param {OrganEventCustomData} customData
 * @param {Internal.LivingHurtEvent} event 
 * @param {Internal.ItemStack} organItem
 * @param {number} organIndex
 * @param {string} slotType
 */
function LilyPadLungDoDamageDefer(customData, event, organItem, organIndex, slotType) {
    /**@type {Internal.LivingEntity} */
    const source = event.source.actual
    if (source.isPlayer() && OrganItemCoolDown(source, organItem)) return
    /**@type {Internal.LivingEntity} */
    const target = event.entity
    if (!target.isAlive()) return
    if (!target.hasEffect('kubejs:putrid_toxins')) return
    let effect = target.getEffect('kubejs:putrid_toxins')
    let damage = GetPutridToxinsDamage(target)
    if (!target.hasEffect('kubejs:putrid_toxins')) return
    if (event.amount > damage) {
        let damage = GetPutridToxinsDamage(target)
        target.potionEffects.add('kubejs:putrid_toxins', effect.duration, Math.min(effect.amplifier + 1, 4), false, false)
        SetPutridToxinsDamage(target, damage)
    } else if (slotType == FertileSlot && event.amount < damage) {
        target.potionEffects.getActive('kubejs:putrid_toxins').setDuration(effect.duration + 5 * 20)
    }
}


RegistryOrganStrategy(
    new OrganStrategyModel('kubejs:lily_pad_lung')
        .addOnlyStrategy('entity_do_damage', LilyPadLungDoDamageDefer, -1)
)