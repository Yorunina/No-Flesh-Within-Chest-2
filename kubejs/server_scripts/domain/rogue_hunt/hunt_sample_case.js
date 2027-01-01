// priority: 400
const HuntSurgicalSamples = [
    'kubejs:pig_stomach', 'kubejs:horse_tendon', 'kubejs:deer_horn',
    'kubejs:pufferfish_liver', 'kubejs:piston_muscle', 'kubejs:giant_claw'
]

ItemEvents.rightClicked('kubejs:hunt_sample_case', event => {
    if (event.item.count == 1) OpenOrganDraft(event.player, event.hand, event.item, HuntSurgicalSamples, false)
    return event.cancel()
})
