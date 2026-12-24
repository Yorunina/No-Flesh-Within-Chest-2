// priority: 0
/** @typedef {{id: string, guide: string | null, specimen: string, medium: string, result: string}} HuntPressRecipe */
/** @type {HuntPressRecipe[]} */
global.HuntPressRecipes = [
    { id: 'p01', guide: null, specimen: 'swarm_specimen', medium: 'simple_culture_medium', result: 'hedgehog_thorn' },
    { id: 'p02', guide: null, specimen: 'heavy_specimen', medium: 'simple_culture_medium', result: 'iron_repair_device' },
    { id: 'p03', guide: null, specimen: 'swarm_specimen', medium: 'heavy_specimen', result: 'dual_bait' },
    { id: 'p04_rib', guide: 'rib', specimen: 'heavy_specimen', medium: 'culture_medium', result: 'furnace_core' },
    { id: 'p05_intestine_base', guide: 'intestine', specimen: 'swarm_specimen', medium: 'culture_medium', result: 'pitcher_stomach' },
    { id: 'p06_stomach', guide: 'stomach', specimen: 'swarm_specimen', medium: 'culture_medium', result: 'king_of_stomach' },
    { id: 'p07_chimera', guide: 'heart', specimen: 'heavy_specimen', medium: 'culture_medium', result: 'chimera_heart' },
    { id: 'p08_rose', guide: 'heart', specimen: 'swarm_specimen', medium: 'culture_medium', result: 'rose_quartz_heart' },
    { id: 'p09_magic', guide: 'lung', specimen: 'swarm_specimen', medium: 'culture_medium', result: 'amethyst_core' },
    { id: 'p10_fire', guide: 'muscle', specimen: 'heavy_specimen', medium: 'culture_medium', result: 'fiery_core' },
    { id: 'p11_parasite', guide: 'stomach', specimen: 'heavy_specimen', medium: 'culture_medium', result: 'parasitism_stomach' }
]

StartupEvents.registry('item', event => {
    event.create('kubejs:swarm_specimen').texture('kubejs:item/specimen_press/swarm_specimen')
    event.create('kubejs:heavy_specimen').texture('kubejs:item/specimen_press/heavy_specimen')
    event.create('kubejs:dual_bait').texture('kubejs:item/specimen_press/dual_bait')
})

MBDRegistryEvents.machine(event => {
    let guides = []
    global.HuntPressRecipes.forEach(recipe => {
        if (!recipe.guide) return
        let item = 'kubejs:' + recipe.guide
        if (guides.indexOf(item) < 0) guides.push(item)
    })
    let press = event.create('single', 'mbd2:specimen_press')
        .slots('guide,specimen,medium', 'result')
        .filter('guide', true, guides.join(','))
        .filter('specimen', true, 'kubejs:swarm_specimen,kubejs:heavy_specimen')
        .filter('medium', true, 'kubejs:heavy_specimen,kubejs:simple_culture_medium,kubejs:culture_medium')
        .jei(true)
    global.HuntPressRecipes.forEach(recipe => {
        press.jeiGuide('mbd2:specimen_press/' + recipe.id, recipe.guide ? 'kubejs:' + recipe.guide : 'mbd2:specimen_press',
            'kubejs:' + recipe.specimen + ',kubejs:' + recipe.medium, '', '')
    })
    press.panel(176, 166, 'kubejs:textures/gui/machine/', 7, 83, 'kubejs:textures/gui/solt_transparent.png')
        .slot('guide', 16, 48)
        .slot('specimen', 64, 18)
        .slot('medium', 64, 44)
        .slot('result', 131, 30)
        .meter('progress', 81, 21, 49, 36, 'processing', 'right', 1)
})
