// priority: 999
const LayLootBlocks = BlockFilter.ids(['minecraft:hopper', 'create:brass_funnel', 'create:andesite_funnel', 'create:belt'])

/** @param {Internal.PathfinderMob} entity */
function NewLayLootGoal(entity) {
    /** @type {[number, number, number]} */
    const range = [6, 2, 6]
    /** @type {BlockPos | null} */
    let target = null
    return new $CustomGoal(
        'lay_loot', entity,
        /** @param {Internal.PathfinderMob} mob */ mob => {
            if (mob.persistentData.getInt('layLootTimer') > mob.level.time) return false
            target = BlockQuery.nearestForMob(mob, range, LayLootBlocks)
            return target != null
        },
        mob => target != null && mob.persistentData.getInt('layLootTimer') <= mob.level.time,
        true,
        () => {},
        () => { target = null },
        false,
        /** @param {Internal.PathfinderMob} mob */ mob => {
            target = BlockQuery.nearestForMob(mob, range, LayLootBlocks)
            if (!target) return
            const dropPos = target.offset(0, 1, 0)
            if (MAAPos.vec(mob).distanceTo(MAAPos.center(dropPos)) > 2) {
                NavigateWithDegrade(mob, dropPos, 1.0)
                return
            }
            SpawnLootAtLocation(mob.level, dropPos, Utils.rollChestLoot(mob.getLootTable()).toArray())
            mob.persistentData.putInt('layLootTimer', mob.level.time + 20 * 240)
        }
    )
}