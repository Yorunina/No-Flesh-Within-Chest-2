// priority: 500
RegistryHuntIncense('kubejs:nether_hunt_incense', {
    interval: 45,
    count: 2,
    health: 1.6,
    attack: 0.12,
    armor: 0.4,
    pool: new WeightRandomModel()
        .addWeightRandom('minecraft:zoglin', 45)
        .addWeightRandom('minecraft:blaze', 30)
        .addWeightRandom('cataclysm:ignited_berserker', 20)
        .addWeightRandom('minecraft:ghast', 5)
})
