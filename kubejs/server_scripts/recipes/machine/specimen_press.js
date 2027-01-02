// priority: 500
ServerEvents.recipes(event => {
    const type = 'mbd2:specimen_press'
    global.HuntPressRecipes.forEach(recipe => {
        // MBD2 按槽位匹配；交换上下两槽的配方只参与加工，不重复展示。
        for (let swapped of [false, true]) {
            let upper = swapped ? recipe.lower : recipe.upper
            let lower = swapped ? recipe.upper : recipe.lower
            event.custom({
                type: type, duration: 100, jei: !swapped,
                inputs: [
                    { slot: 0, item: recipe.blank ? 'kubejs:needle_blank' : 'kubejs:rift_crystal', count: recipe.blank ? 1 : 8, consume: true },
                    { slot: 1, item: 'kubejs:' + upper, count: 1, consume: true },
                    { slot: 2, item: 'kubejs:' + lower, count: 1, consume: true }
                ],
                outputs: [{ slot: 0, item: 'kubejs:' + recipe.result, count: 1 }]
            }).id(type + '/' + recipe.result + (swapped ? '_swapped' : ''))
        }
    })
})