// priority: 500
JEIEvents.subtypes(event => {
    global.OrganBagCategories.forEach(category => {
        event.registerInterpreter(Item.of('kubejs:' + category + '_organ_bag').item, stack => {
            return stack.hasNBT() && stack.getNbt().getBoolean('HuntTideBag') ? 'tide' : 'ordinary'
        })
    })
})

JEIEvents.addItems(event => {
    global.OrganBagCategories.forEach(category => {
        event.add(Item.of('kubejs:' + category + '_organ_bag', { HuntTideBag: true }))
    })
})

JEIAddedEvents.registerCategories(event => {
    event.custom('kubejs:organ_bag', category => {
        const guiHelper = category.jeiHelpers.guiHelper
        category.title(Text.translatable('jei.category.kubejs.organ_bag.name'))
        category.setWidth(162)
        category.setHeight(112)
        category.background(guiHelper.createBlankDrawable(0, 0))
        category.icon(guiHelper.createDrawableItemStack(Item.of('kubejs:common_organ_bag')))
        category.isRecipeHandled(recipe => true)
        category.handleLookup((builder, recipe, focuses) => {
            const data = recipe.data
            builder.addSlot('input', 1, 1).addItemStack(data.bag).setBackground(guiHelper.getSlotDrawable(), -1, -1)
            data.outputs.forEach((stack, i) => {
                builder.addSlot('output', 1 + i % 9 * 18, 23 + Math.floor(i / 9) * 18)
                    .addItemStack(stack).setBackground(guiHelper.getSlotDrawable(), -1, -1)
            })
        })
        category.setDrawHandler((recipe, recipeSlotsView, guiGraphics, mouseX, mouseY) => {
            guiGraphics.drawWordWrap(Client.font, Text.translatable(recipe.data.label), 23, 5, 139, 0x404040)
        })
    })
})

JEIAddedEvents.registerRecipes(event => {
    const recipes = event.custom('kubejs:organ_bag')
    const ranks = ['common', 'fine', 'rare', 'epic', 'legendary']
    const cores = global.HuntPressRecipes.filter(recipe => recipe.guide).map(recipe => 'kubejs:' + recipe.result)
    const organs = []

    function addBag(kind, items, tide) {
        const id = 'kubejs:' + kind + '_organ_bag'
        const bag = tide ? Item.of(id, { HuntTideBag: true }) : Item.of(id)
        const label = tide ? 'jei.category.kubejs.organ_bag.tide' : 'jei.category.kubejs.organ_bag.random'
        for (let i = 0; i < items.length; i += 45) {
            recipes.add({ bag: bag, label: label, outputs: items.slice(i, i + 45) })
        }
    }

    for (let rank = 0; rank < 6; rank++) {
        let items = []
        Ingredient.of('#kubejs:rank_' + rank).getStacks().forEach(stack => {
            if (!stack.hasTag('kubejs:organ') || stack.hasTag('kubejs:pseudo_organ')) return
            items.push(stack)
            organs.push({ stack: stack, rank: rank })
        })
        if (rank < ranks.length) addBag(ranks[rank], items, false)
    }
    global.OrganBagCategories.forEach(category => {
        let ordinary = []
        let tide = []
        organs.forEach(organ => {
            if (!organ.stack.hasTag('kubejs:' + category)) return
            ordinary.push(organ.stack)
            if (organ.rank <= 3 && cores.indexOf(String(organ.stack.id)) < 0) tide.push(organ.stack)
        })
        addBag(category, ordinary, false)
        addBag(category, tide, true)
    })
})
