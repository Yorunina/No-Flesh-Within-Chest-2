// priority: 500
RegistryHuntIncense('kubejs:wilden_hunt_incense', {
    interval: 25,
    count: 4,
    health: 0.7,
    attack: 0.15,
    armor: 0.3,
    speed: 0.08,
    pool: new WeightRandomModel()
        .addWeightRandom('ars_nouveau:wilden_hunter', 45)
        .addWeightRandom('ars_nouveau:wilden_stalker', 35)
        .addWeightRandom('ars_nouveau:wilden_guardian', 20)
})
