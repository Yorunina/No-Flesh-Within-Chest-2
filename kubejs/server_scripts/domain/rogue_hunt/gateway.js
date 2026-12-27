// priority: 500


BlockEvents.rightClicked('playershells:shell_forge', event => {
    if (!$Hunt.isGateway(event.level, event.block.pos)) return
    if (event.hand == 'main_hand') {
        const sneaking = event.player.isShiftKeyDown()
        if (!sneaking && event.item.id == 'kubejs:hunt_starter_bag') return OpenHuntStarterBag(event)
        $Hunt.leave(event.player, sneaking)
    }
    event.cancel()
})
