// priority: 500
// 只限制生骸替代配方，不限制原有配方或成品。
AStages.addRestrictionForRecipe('buried/recipes', 'buried_recipes', 'minecraft:crafting', [
    'kubejs:buried/chest_opener',
    'kubejs:buried/leather',
    'kubejs:buried/rope',
    'kubejs:buried/ash_cake',
    'kubejs:buried/ash_cake_from_flour',
    'kubejs:buried/soul_lantern',
    'kubejs:buried/grave_eye'
])

ServerEvents.recipes(event => {
    event.shapeless('chestcavity:chest_opener', ['minecraft:bone', 'minecraft:flint', 'minecraft:rotten_flesh'])
        .id('kubejs:buried/chest_opener')
    event.shapeless('minecraft:leather', ['minecraft:rotten_flesh', 'minecraft:bone_meal'])
        .id('kubejs:buried/leather')
    event.shapeless('supplementaries:rope', ['minecraft:rotten_flesh', 'minecraft:string'])
        .id('kubejs:buried/rope')

    event.shapeless('kubejs:ash_cake', ['supplementaries:ash', 'minecraft:rotten_flesh', 'minecraft:wheat'])
        .id('kubejs:buried/ash_cake')
    event.shapeless(Item.of('kubejs:ash_cake', 4), ['supplementaries:ash', 'minecraft:rotten_flesh', '#forge:flour'])
        .id('kubejs:buried/ash_cake_from_flour')

    event.shapeless('kubejs:soul_lantern', ['minecraft:bone', 'minecraft:rotten_flesh', 'minecraft:lantern', 'minecraft:soul_sand'])
        .id('kubejs:buried/soul_lantern')
    event.shapeless('kubejs:grave_eye', ['minecraft:spider_eye', 'minecraft:bone_meal', 'minecraft:rotten_flesh', 'minecraft:paper'])
        .id('kubejs:buried/grave_eye')
})
