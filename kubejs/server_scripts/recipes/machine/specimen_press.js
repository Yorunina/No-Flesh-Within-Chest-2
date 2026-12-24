// priority: 500
ServerEvents.recipes(event => {
    global.HuntPressRecipes.forEach(recipe => {
        let id = 'mbd2:specimen_press/' + recipe.id
        let inputs = [
            { slot: 1, item: 'kubejs:' + recipe.specimen, count: 1, consume: true },
            { slot: 2, item: 'kubejs:' + recipe.medium, count: 1, consume: true }
        ]
        if (recipe.guide) inputs.unshift({ slot: 0, item: 'kubejs:' + recipe.guide, count: 1, consume: false, anyNbt: true })
        else MBDWork.on(id, 'check', ctx => ctx.getMachine().getItemStored('guide').isEmpty())
        event.custom({
            type: 'mbd2:specimen_press', duration: 100, jei: true, scripted: !recipe.guide,
            inputs: inputs, outputs: [{ slot: 0, item: 'kubejs:' + recipe.result, count: 1 }]
        }).id(id)
    })
})
