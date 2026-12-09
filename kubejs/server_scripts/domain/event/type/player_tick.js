// priority: 999
const CuriosPlayerTickEvent = new CuriosEventModel('player_tick')
const TetraPlayerTickEvent = new TetraEffectEventModel('player_tick')

PlayerEvents.tick(event => {
    const player = event.player
    if (!player || player.age % 20 != 0) return
    CuriosPlayerTickEvent.run(player, {}, [event])
    if (player.age % 200 == 0) TetraPlayerTickEvent.run(player, {}, [event])
})