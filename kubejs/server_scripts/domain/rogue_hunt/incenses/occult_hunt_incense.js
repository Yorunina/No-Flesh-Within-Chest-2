// priority: 500
RegistryHuntIncense('kubejs:occult_hunt_incense', {
    interval: 40,
    count: 2,
    health: 1.3,
    attack: 0.03,
    armor: 0.6,
    pool: new WeightRandomModel()
        .addWeightRandom('minecraft:evoker', 30)
        .addWeightRandom('minecraft:witch', 20)
        .addWeightRandom('illagerinvasion:alchemist', 15)
        .addWeightRandom('illagerinvasion:sorcerer', 15)
        .addWeightRandom('illagerinvasion:archivist', 10)
        .addWeightRandom('illagerinvasion:firecaller', 7)
        .addWeightRandom('illagerinvasion:necromancer', 3)
})
