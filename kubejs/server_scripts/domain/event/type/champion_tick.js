// priority: -1000
const ChampionTickKeys = Object.keys(ChampionStrategyMap).filter(key => {
    const handlers = ChampionStrategyMap[key].strategyMap.entity_tick
    return handlers && handlers.length > 0
})

MAAEvents.entityTick({ interval: 20, nbt: NBTFilter.anyKey('champion', ChampionTickKeys) }, event => {
    ChampionEntityTickEvent.run(event.entity, {}, [event.nativeEvent])
})