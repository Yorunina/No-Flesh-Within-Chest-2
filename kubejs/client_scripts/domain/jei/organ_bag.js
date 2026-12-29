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
        const texture = new ResourceLocation('kubejs:textures/gui/jei/organ_bag.png')
        const slot = guiHelper.createDrawable(texture, 176, 0, 18, 18)
        category.setWidth(174)
        category.setHeight(124)
        category.background(guiHelper.createBlankDrawable(0, 0))
        category.icon(guiHelper.createDrawableItemStack(Item.of('kubejs:common_organ_bag')))
        category.isRecipeHandled(recipe => true)
        category.handleLookup((builder, recipe, focuses) => {
            const data = recipe.data
            builder.addSlot('input', 7, data.top + 5).addItemStack(data.bag)
            const columns = Math.ceil(data.outputs.length / data.rows)
            data.outputs.forEach((stack, i) => {
                const row = Math.floor(i / columns)
                const count = Math.min(columns, data.outputs.length - row * columns)
                const x = 7 + (9 - count) * 9 + i % columns * 18
                builder.addSlot('output', x, data.top + 29 + row * 18)
                    .addItemStack(stack).setBackground(slot, -1, -1)
            })
        })
        category.setDrawHandler((recipe, recipeSlotsView, guiGraphics, mouseX, mouseY) => {
            const data = recipe.data
            const v = data.tide ? 128 : 0
            const height = 118 - data.top * 2
            guiGraphics.blit(texture, 0, data.top, 0, 0, v, 174, height, 256, 256)
            guiGraphics.blit(texture, 0, data.top + height, 0, 0, v + 118, 174, 6, 256, 256)
            guiGraphics.drawWordWrap(Client.font, data.name, 32, data.top + 9, 104, 0xFFF2D7)
            if (data.tide) guiGraphics.drawWordWrap(Client.font, data.tide, 143, data.top + 9, 25, 0x152B31)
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
        const name = Text.translatable('item.kubejs.' + kind + '_organ_bag')
        const badge = tide ? Text.translatable('jei.category.kubejs.organ_bag.tide') : null
        for (let i = 0; i < items.length; i += 45) {
            let outputs = items.slice(i, i + 45)
            let rows = Math.ceil(outputs.length / 9)
            let top = (5 - rows) * 9
            recipes.add({ bag: bag, name: name, tide: badge, rows: rows, top: top, outputs: outputs })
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
