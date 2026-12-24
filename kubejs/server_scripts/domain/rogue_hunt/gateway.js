// priority: 500


BlockEvents.rightClicked('playershells:shell_forge', event => {
    if (!$Hunt.isGateway(event.level, event.block.pos)) return
    if (event.hand == 'main_hand') $Hunt.leave(event.player, event.player.isShiftKeyDown())
    event.cancel()
})
