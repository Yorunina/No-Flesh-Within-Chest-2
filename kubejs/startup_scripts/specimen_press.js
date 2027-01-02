// priority: 0
const HuntPressMaterials = ['feast_salt', 'nursery_bud', 'rose_thorn', 'furnace_iron', 'pulse_spring']

const HuntPressConfig = /** @type {typeof global & {HuntPressDrops: Record<string, {crystal: number, material?: string, chance?: number}>}} */ (global)
HuntPressConfig.HuntPressDrops = {
    'kubejs:undead_hunt_incense': { crystal: 3 },
    'kubejs:brood_hunt_incense': { crystal: 2, material: 'nursery_bud', chance: 3 },
    'kubejs:wilden_hunt_incense': { crystal: 2, material: 'feast_salt', chance: 4 },
    'kubejs:pillager_hunt_incense': { crystal: 2, material: 'furnace_iron', chance: 4 },
    'kubejs:vindicator_hunt_incense': { crystal: 3, material: 'pulse_spring', chance: 6 },
    'kubejs:nether_hunt_incense': { crystal: 4, material: 'furnace_iron', chance: 8 },
    'kubejs:occult_hunt_incense': { crystal: 3, material: 'rose_thorn', chance: 7 },
    'kubejs:construct_hunt_incense': { crystal: 4, material: 'pulse_spring', chance: 8 }
}

/** @type {{upper: string, lower: string, result: string, blank?: boolean}[]} */
global.HuntPressRecipes = [
    { upper: 'feast_salt', lower: 'nursery_bud', result: 'pitcher_stomach' },
    { upper: 'feast_salt', lower: 'pulse_spring', result: 'king_of_stomach' },
    { upper: 'feast_salt', lower: 'furnace_iron', result: 'fiery_core' },
    { upper: 'nursery_bud', lower: 'furnace_iron', result: 'parasitism_stomach' },
    { upper: 'nursery_bud', lower: 'pulse_spring', result: 'chimera_heart' },
    { upper: 'nursery_bud', lower: 'rose_thorn', result: 'rose_quartz_liver' },
    { upper: 'rose_thorn', lower: 'pulse_spring', result: 'amethyst_core' },
    { upper: 'furnace_iron', lower: 'pulse_spring', result: 'furnace_core' },
    { upper: 'feast_salt', lower: 'pulse_spring', result: 'gula_injection', blank: true },
    { upper: 'furnace_iron', lower: 'pulse_spring', result: 'revolution_machine_injection', blank: true },
    { upper: 'nursery_bud', lower: 'rose_thorn', result: 'rose_injection', blank: true },
    { upper: 'feast_salt', lower: 'nursery_bud', result: 'plant_injection', blank: true }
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
        .filter('crystal', true, 'kubejs:rift_crystal,kubejs:needle_blank')
        .filter('upper', true, materials)
        .filter('lower', true, materials)
        .jei(true)
    global.HuntPressRecipes.forEach(recipe => {
        press.jeiGuide('mbd2:specimen_press/' + recipe.result, recipe.blank ? 'kubejs:needle_blank' : 'kubejs:rift_crystal',
            'kubejs:' + recipe.upper + ',kubejs:' + recipe.lower, '', '')
    })
    press.panel(176, 166, 'kubejs:textures/gui/machine/', 7, 83, 'kubejs:textures/gui/solt_transparent.png')
        .slot('crystal', 16, 48)
        .slot('upper', 64, 18)
        .slot('lower', 64, 44)
        .slot('result', 131, 30)
        .meter('progress', 81, 21, 49, 36, 'processing', 'right', 1)
})