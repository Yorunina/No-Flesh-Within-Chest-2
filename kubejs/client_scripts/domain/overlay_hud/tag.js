// priority: 500
ChestCavityEvents.overlayHud(event => {
    OverlayTagLine(event, 'kubejs:magic', [3, 6])
    OverlayTagLine(event, 'kubejs:relics', [4, 5, 10])
    OverlayTagLine(event, 'kubejs:infected', [2, 5])
    OverlayTagLine(event, 'kubejs:machine', [3, 6])
    OverlayTagLine(event, 'kubejs:nether', [3, 6])
    OverlayTagLine(event, 'kubejs:ender', [6])
    OverlayTagLine(event, 'kubejs:food', [3, 6])
    OverlayTagLine(event, 'kubejs:plant', [3, 6, 9])
    OverlayTagLine(event, 'kubejs:rose', [8])
    OverlayTagLine(event, 'kubejs:revolution', [3])
    OverlayTagLine(event, 'kubejs:factory', [4, 8])
    OverlayTagLine(event, 'kubejs:giant', [3, 6, 9])
    OverlayComboTagLine(event, 'kubejs:infected_rose', [
        { 'kubejs:infected': 6, 'kubejs:rose': 3 }
    ])
    OverlayComboTagLine(event, 'kubejs:machine_revolution', [
        { 'kubejs:machine': 6, 'kubejs:revolution': 3 }
    ])
})