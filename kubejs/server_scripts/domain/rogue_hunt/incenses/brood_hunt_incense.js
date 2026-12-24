// priority: 500
RegistryHuntIncense('kubejs:brood_hunt_incense', {
    interval: 18,
    count: 8,
    health: 0.25,
    attack: 0.03,
    speed: 0.06,
    pool: new WeightRandomModel()
        .addWeightRandom('minecraft:spider', 45)
        .addWeightRandom('minecraft:cave_spider', 35)
        .addWeightRandom('minecraft:silverfish', 20)
})
