// priority: 0
const HuntPressMaterials = ['feast_salt', 'nursery_bud', 'rose_thorn', 'furnace_iron', 'pulse_spring']

/** @type {{upper: string, lower: string, result: string}[]} */
global.HuntPressRecipes = [
    { upper: 'feast_salt', lower: 'nursery_bud', result: 'pitcher_stomach' },
    { upper: 'feast_salt', lower: 'pulse_spring', result: 'king_of_stomach' },
    { upper: 'feast_salt', lower: 'furnace_iron', result: 'fiery_core' },
    { upper: 'nursery_bud', lower: 'furnace_iron', result: 'parasitism_stomach' },
    { upper: 'nursery_bud', lower: 'pulse_spring', result: 'chimera_heart' },
    { upper: 'nursery_bud', lower: 'rose_thorn', result: 'rose_quartz_liver' },
    { upper: 'rose_thorn', lower: 'pulse_spring', result: 'amethyst_core' },
    { upper: 'furnace_iron', lower: 'pulse_spring', result: 'furnace_core' }
]

StartupEvents.registry('item', event => {
    let items = ['hunt_seal', 'rift_crystal']
    items.concat(HuntPressMaterials).forEach(id => {
        event.create('kubejs:' + id).texture('kubejs:item/specimen_press/' + id)
    })
})

MBDRegistryEvents.machine(event => {
    let materials = HuntPressMaterials.map(id => 'kubejs:' + id).join(',')
    let press = event.create('single', 'mbd2:specimen_press')
        .slots('crystal,upper,lower', 'result')
        .filter('crystal', true, 'kubejs:rift_crystal')
        .filter('upper', true, materials)
        .filter('lower', true, materials)
        .jei(true)
    global.HuntPressRecipes.forEach(recipe => {
        press.jeiGuide('mbd2:specimen_press/' + recipe.result, 'kubejs:rift_crystal',
            'kubejs:' + recipe.upper + ',kubejs:' + recipe.lower, '', '')
    })
    press.panel(176, 166, 'kubejs:textures/gui/machine/', 7, 83, 'kubejs:textures/gui/solt_transparent.png')
        .slot('crystal', 16, 48)
        .slot('upper', 64, 18)
        .slot('lower', 64, 44)
        .slot('result', 131, 30)
        .meter('progress', 81, 21, 49, 36, 'processing', 'right', 1)
})
