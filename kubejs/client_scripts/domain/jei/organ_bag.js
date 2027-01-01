// priority: 500
/** @type {Record<string, number>} */
const OrganBagSizes = {}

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
    const entries = []
    for (let rank = 0; rank < 6; rank++) {
        Ingredient.of('#kubejs:rank_' + rank).getStacks().forEach(item => {
            if (item.hasTag('kubejs:organ') && !item.hasTag('kubejs:pseudo_organ')) entries.push({ item: item, rank: rank })
        })
    }
    const pools = global.OrganBags.index(entries)
    Object.keys(pools).forEach(kind => {
        let bag = global.OrganBags.create(kind)
        let items = pools[kind].map(id => Item.of(id))
        OrganBagSizes[bag.id] = items.length
        for (let i = 0; i < items.length; i += 45) {
            recipes.add({ bag: bag, label: 'rc_organ_draft.pool', outputs: items.slice(i, i + 45) })
        }
    })
})
