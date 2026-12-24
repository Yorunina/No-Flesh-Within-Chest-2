// priority: 500
RegistryHuntIncense('kubejs:undead_hunt_incense', {
    interval: 30,
    count: 4,
    health: 0.2,
    attack: 0.05,
    armor: 1,
    pool: new WeightRandomModel()
        .addWeightRandom('minecraft:zombie', 80)
        .addWeightRandom('minecraft:skeleton', 20)
})
