// priority: 500
RegistryHuntIncense('kubejs:pillager_hunt_incense', {
    interval: 22,
    count: 6,
    health: 0.4,
    attack: 0.06,
    armor: 0.5,
    pool: new WeightRandomModel()
        .addWeightRandom('minecraft:pillager', 45)
        .addWeightRandom('illagerinvasion:provoker', 25)
        .addWeightRandom('illagerinvasion:marauder', 15)
        .addWeightRandom('minecraft:illusioner', 15)
})
