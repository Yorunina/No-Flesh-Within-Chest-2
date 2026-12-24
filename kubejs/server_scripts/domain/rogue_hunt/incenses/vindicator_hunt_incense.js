// priority: 500
RegistryHuntIncense('kubejs:vindicator_hunt_incense', {
    interval: 35,
    count: 3,
    health: 0.9,
    attack: 0.14,
    armor: 1.8,
    toughness: 0.6,
    pool: new WeightRandomModel()
        .addWeightRandom('minecraft:vindicator', 45)
        .addWeightRandom('illagerinvasion:basher', 30)
        .addWeightRandom('illagerinvasion:inquisitor', 15)
        .addWeightRandom('minecraft:ravager', 10)
})
