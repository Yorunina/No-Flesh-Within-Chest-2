// priority: 500
RegistryHuntIncense('kubejs:construct_hunt_incense', {
    interval: 50,
    count: 1,
    health: 0.2,
    attack: 0.1,
    armor: 2.2,
    toughness: 0.8,
    pool: new WeightRandomModel()
        .addWeightRandom('cataclysm:the_watcher', 55)
        .addWeightRandom('cataclysm:the_prowler', 45)
})
