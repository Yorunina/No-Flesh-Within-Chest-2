StartupEvents.registry('item', event => {
    event.create('kubejs:fourth_day_call').maxStackSize(1)
    event.create('kubejs:ash_cake').food(food => food.hunger(0).saturation(0).alwaysEdible()
        .effect('minecraft:fire_resistance', 400, 0, 1))
    event.create('kubejs:soul_lantern').maxStackSize(1)
    event.create('kubejs:grave_eye').maxStackSize(1)
})
