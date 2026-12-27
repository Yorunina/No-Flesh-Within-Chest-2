// priority: 1000
AStages.addRestrictionForRecipe('gula/gula_injection_recipe', 'ftb_gula_injection_recipe', 'biomancy:bio_forging', ['kubejs:gula_injection'])
AStages.addRestrictionForRecipe('revolution_machine/revolution_machine_injection_recipe', 'ftb_revolution_machine_injection_recipe', 'biomancy:bio_forging', ['kubejs:revolution_machine_injection'])
AStages.addRestrictionForRecipe('rose/rose_injection_recipe', 'ftb_rose_injection_recipe', 'biomancy:bio_forging', ['kubejs:rose_injection'])
AStages.addRestrictionForRecipe('infinity_soil/infinity_soil_recipe', 'ftb_infinity_soil_recipe', 'biomancy:bio_forging', ['kubejs:infinity_soil'])
AStages.addRestrictionForRecipe('relics_incense/relics_incense_recipe', 'relics_knowledge_1', 'biomancy:bio_forging', ['kubejs:relics_incense'])
AStages.addRestrictionForRecipe('ancient_incense/ancient_incense_recipe', 'relics_knowledge_2', 'biomancy:bio_forging', ['kubejs:ancient_incense'])

ServerEvents.recipes(event => {
    event.recipes.biomancy.bio_forging([Ingredient.of('#farm_and_charm:dough', 4), Ingredient.of('#kubejs:muscle'), Item.of('biomancy:healing_additive')], Item.of('kubejs:gluten_muscle'), 'biomancy:organ', 10)
    event.recipes.biomancy.bio_forging([Item.of('bakery:baguette'), Ingredient.of('#kubejs:bone'), Item.of('biomancy:healing_additive')], Item.of('kubejs:baguette_bone'), 'biomancy:organ', 10)
    event.recipes.biomancy.bio_forging([Item.of('minecraft:sugar', 8), Ingredient.of('#kubejs:heart'), Item.of('biomancy:healing_additive')], Item.of('kubejs:sweet_heart'), 'biomancy:organ', 10)
    event.recipes.biomancy.bio_forging([Item.of('brewery:mashed_potatoes', 8), Item.of('kubejs:taste_worm_powder'), Item.of('biomancy:healing_additive'), Item.of('biomancy:living_flesh', 4)], Item.of('kubejs:mashed_potato_pancreas'), 'biomancy:organ', 20)
    event.recipes.biomancy.bio_forging([Item.of('candlelight:beef_wellington', 8), Item.of('kubejs:taste_worm_powder'), Item.of('biomancy:healing_additive'), Item.of('biomancy:living_flesh', 4)], Item.of('kubejs:living_beef_wellington'), 'biomancy:organ', 20)

    event.recipes.biomancy.bio_forging([Item.of('biomancy:acid_extract', 4), Item.of('biomancy:mineral_fragment', 4), Item.of('biomancy:bone_fragments', 4), Item.of('bakery:jar', 1)], Item.of('kubejs:small_acid_tank'), 'biomancy:organ', 30)

    event.recipes.biomancy.bio_forging([Item.of('biomancy:elastic_fibers', 1), Item.of('biomancy:mineral_fragment', 1), Item.of('minecraft:diamond', 1)], Item.of('kubejs:empty_injection'), 'biomancy:organ', 8)

    event.remove({ output: 'modulargolems:metal_golem_template' })
    event.recipes.biomancy.bio_forging([Item.of('minecraft:clay_ball', 4), Item.of('biomancy:flesh_bits', 1), Ingredient.of('#forge:ingots/copper', 1)], Item.of('modulargolems:metal_golem_template'), 'biomancy:components', 2)

    event.recipes.biomancy.bio_forging([Item.of('kubejs:player_21_injection', 1), Item.of('kubejs:inactivated_neuron_tumor', 1), Item.of('biomancy:healing_additive', 1)], Item.of('kubejs:player_25_injection'), 'biomancy:organ', 20)

    event.recipes.biomancy.bio_forging([Item.of('kubejs:player_25_injection', 1), Item.of('biomancy:bloomberry', 1), Item.of('biomancy:frenzy_serum', 1)], Item.of('kubejs:player_27_injection'), 'biomancy:organ', 50)

    event.recipes.biomancy.bio_forging([Item.of('graveyard:dark_iron_block', 1), Item.of('kubejs:small_acid_tank', 2), Item.of('minecraft:glass', 6)], Item.of('mbd2:growth_vat'), 'biomancy:machines', 50)
    event.recipes.biomancy.bio_forging([Item.of('minecraft:iron_block', 2), Item.of('biomancy:living_flesh', 8), Item.of('biomancy:healing_additive', 2), Item.of('minecraft:ender_pearl')], Item.of(/** @type {Special.Item} */ ('playershells:shell_forge')), 'biomancy:machines', 50).id('kubejs:shell_forge')

    event.recipes.biomancy.bio_forging([Item.of('biomancy:malignant_flesh', 1), Item.of('biomancy:acid_extract', 4)], Item.of('biomancy:primal_orifice'), 'biomancy:misc', 10)

    event.recipes.biomancy.bio_forging([Item.of('biomancy:healing_additive', 1), Item.of('biomancy:living_flesh', 16), Item.of('chestcavity:chest_opener', 1), Item.of('minecraft:iron_ingot', 16)], Item.of('chestcavity:surgical_box', '{Inventory:[],InventoryType:"kubejs:player_17",Size:17}'), 'biomancy:organ', 10)

    event.recipes.biomancy.bio_forging([Item.of('biomancy:healing_additive', 1), Item.of('kubejs:worm_of_taste', 1), Item.of('biomancy:toxin_gland', 1)], Item.of('kubejs:tasty_gland'), 'biomancy:organ', 10)

    event.recipes.biomancy.bio_forging([Item.of('dummmmmmy:target_dummy', 1), Item.of('minecraft:iron_block', 1), Ingredient.of('#kubejs:spine', 1)], Item.of('kubejs:damage_mod'), 'biomancy:organ', 40)

    event.recipes.biomancy.bio_forging([Item.of('ars_nouveau:ritual_scrying', 1), Item.of('minecraft:gold_block', 3), Ingredient.of('#kubejs:stomach', 1)], Item.of('kubejs:scry_stomach_pouch'), 'biomancy:organ', 10)

    event.recipes.biomancy.bio_forging([Ingredient.of('#forge:heads', 1), Item.of('kubejs:silverfish_gland', 1), Item.of('biomancy:bio_lumens', 1)], Item.of('kubejs:animted_soul'), 'biomancy:organ', 20)

    event.recipes.biomancy.bio_forging([Ingredient.of('#kubejs:liver'), Item.of('minecraft:compass'), Item.of('biomancy:flesh_bits')], Item.of('kubejs:navigating_liver'), 'biomancy:organ', 20)
    event.recipes.biomancy.bio_forging([Item.of('minecraft:map'), Item.of('minecraft:leather'), Item.of('minecraft:redstone')], Item.of('maa:structure_selector'), 'biomancy:organ', 5)
    event.recipes.biomancy.bio_forging([Item.of('minecraft:map'), Item.of('minecraft:leather'), Item.of('minecraft:mossy_cobblestone')], Item.of('maa:biome_selector'), 'biomancy:organ', 5)
    event.recipes.biomancy.bio_forging([Item.of('minecraft:map'), Item.of('minecraft:leather'), Item.of('minecraft:diamond')], Item.of('maa:create_ore_excavation_selector'), 'biomancy:organ', 5)

    event.recipes.biomancy.bio_forging([Ingredient.of('#kubejs:heart'), Item.of('biomancy:healing_additive'), Item.of('minecraft:enchanted_golden_apple'), Item.of('biomancy:flesh_bits', 4)], Item.of('kubejs:heart_of_mercy'), 'biomancy:organ', 100)
    event.recipes.biomancy.bio_forging([Ingredient.of('#kubejs:heart'), Item.of('biomancy:ageing_serum'), Item.of('biomancy:fibrous_flesh')], Item.of('kubejs:malignant_cavity_flesh'), 'biomancy:organ', 30)
    event.recipes.biomancy.bio_forging([Ingredient.of('#kubejs:bone'), Item.of('minecraft:crimson_fungus'), Item.of('biomancy:regenerative_fluid')], Item.of('kubejs:crimson_rib'), 'biomancy:organ', 30)

    event.recipes.biomancy.bio_forging([Item.of('biomancy:living_flesh'), Item.of('kubejs:swollen_stamen'), Item.of('minecraft:sunflower')], Item.of('kubejs:vita_sunflower'), 'biomancy:organ', 30)

    event.recipes.biomancy.bio_forging([Item.of('biomancy:living_flesh'), Item.of('kubejs:swollen_stamen'), Item.of('minecraft:weeping_vines')], Item.of('kubejs:tentacles_harvester'), 'biomancy:organ', 30)

    event.recipes.biomancy.bio_forging([Item.of('supplementaries:ash', 8), Item.of('minecraft:nether_wart', 8), Item.of('minecraft:paper', 8)], Item.of('kubejs:relics_incense'), 'biomancy:components', 30).id('kubejs:relics_incense')

    event.recipes.biomancy.bio_forging([Item.of('supplementaries:ash', 8), Item.of('kubejs:ancient_crystal', 1), Item.of('minecraft:paper', 8)], Item.of('kubejs:ancient_incense'), 'biomancy:components', 30).id('kubejs:ancient_incense')

    event.recipes.biomancy.bio_forging([Item.of('kubejs:relics_gem', 3), Item.of('kubejs:ancient_crystal', 3), Item.of('kubejs:relics_paper', 9)], Item.of('kubejs:eternal_incense'), 'biomancy:components', 30).id('kubejs:eternal_incense')

    event.recipes.biomancy.bio_forging([Item.of('biomancy:tough_fibers', 1)], Item.of('kubejs:empty_inducer_serum'), 'biomancy:components', 5)

    event.recipes.biomancy.bio_forging([Item.of('kubejs:magic_mushroom', 8), Item.of('farm_and_charm:fertilized_soil', 1), Item.of('biomancy:water_gel_block', 1)], Item.of('kubejs:infinity_soil'), 'biomancy:components', 50).id('kubejs:infinity_soil')

    event.recipes.biomancy.bio_forging([Item.of('kubejs:player_27_injection'), Item.of('kubejs:magic_mushroom', 8)], Item.of('kubejs:plant_injection', 1), 'biomancy:organ', 100)

    event.recipes.biomancy.bio_forging([Item.of('minecraft:redstone_lamp'), Item.of('tetra:metal_scrap', 4)], Item.of('chestcavity:organ_catalogue'), 'biomancy:organ', 20)

    event.recipes.biomancy.bio_forging([Item.of('kubejs:player_27_injection'), Item.of('kubejs:deserted_gula_worm_nest')], Item.of('kubejs:gula_injection', 1), 'biomancy:organ', 100).id('kubejs:gula_injection')

    event.recipes.biomancy.bio_forging([Item.of('kubejs:player_27_injection'), Item.of('cataclysm:ignitium_ingot', 8)], Item.of('kubejs:revolution_machine_injection', 1), 'biomancy:organ', 100).id('kubejs:revolution_machine_injection')

    event.recipes.biomancy.bio_forging([Item.of('kubejs:player_27_injection'), Item.of('create:polished_rose_quartz', 8)], Item.of('kubejs:rose_injection', 1), 'biomancy:organ', 100).id('kubejs:rose_injection')

    event.recipes.biomancy.bio_forging([Item.of('kubejs:transdimensional_mechanized_injection', 1), Item.of('kubejs:plant_injection', 1)], Item.of('kubejs:transdimensional_plant_injection'), 'biomancy:organ', 100).id('kubejs:transdimensional_plant_injection')

    event.recipes.biomancy.bio_forging([Item.of('kubejs:transdimensional_mechanized_injection', 1), Item.of('kubejs:rose_injection', 1)], Item.of('kubejs:transdimensional_rose_injection'), 'biomancy:organ', 100).id('kubejs:transdimensional_rose_injection')

    event.recipes.biomancy.bio_forging([Item.of('kubejs:transdimensional_mechanized_injection', 1), Item.of('kubejs:relics_awakening_injection', 1)], Item.of('kubejs:transdimensional_relics_injection'), 'biomancy:organ', 100).id('kubejs:transdimensional_relics_injection')
})

AStages.addRestrictionForRecipe('kubejs/factory_injection_recipe', 'ftb_factory_injection_recipe', 'biomancy:bio_forging', [
    'kubejs:factory_injection'
])

ServerEvents.recipes(event => {
    event.recipes.biomancy
        .bio_forging(
            [Item.of('kubejs:player_27_injection'), Item.of('kubejs:factory_ingot')],
            Item.of('kubejs:factory_injection', 1),
            'biomancy:organ',
            100
        )
        .id('kubejs:factory_injection')
})

ServerEvents.recipes(event => {
    event.recipes.biomancy.bio_forging(
        [Item.of('create:honeyed_apple'), Item.of('kubejs:water_wheel'), Item.of('biomancy:healing_additive')],
        Item.of('kubejs:honeyed_stress'),
        'biomancy:organ',
        10
    )

    event.recipes.biomancy.bio_forging([Item.of('kubejs:succulent_pod'), Item.of('kubejs:animal_heart')], Item.of('kubejs:plant_heart'), 'biomancy:organ', 30).id('kubejs:plant_heart')
    event.recipes.biomancy.bio_forging([Item.of('kubejs:succulent_pod'), Item.of('kubejs:animal_rib')], Item.of('kubejs:plant_rib'), 'biomancy:organ', 30).id('kubejs:plant_rib')
    event.recipes.biomancy.bio_forging([Item.of('kubejs:succulent_pod'), Item.of('kubejs:animal_muscle')], Item.of('kubejs:plant_muscle'), 'biomancy:organ', 30).id('kubejs:plant_muscle')
    event.recipes.biomancy.bio_forging([Item.of('kubejs:succulent_pod'), Item.of('kubejs:animal_kidney'), Item.of('biomancy:nutrient_paste', 5)], Item.of('kubejs:plant_lung'), 'biomancy:organ', 30).id('kubejs:plant_lung')
    event.recipes.biomancy.bio_forging([Item.of('kubejs:succulent_pod'), Item.of('kubejs:animal_kidney')], Item.of('kubejs:plant_kidney'), 'biomancy:organ', 30).id('kubejs:plant_kidney')
    event.recipes.biomancy.bio_forging([Item.of('kubejs:succulent_pod'), Item.of('kubejs:animal_liver')], Item.of('kubejs:plant_liver'), 'biomancy:organ', 30).id('kubejs:plant_liver')
    event.recipes.biomancy.bio_forging([Item.of('kubejs:succulent_pod'), Item.of('kubejs:animal_stomach')], Item.of('kubejs:plant_stomach'), 'biomancy:organ', 30).id('kubejs:plant_stomach')
    event.recipes.biomancy.bio_forging([Item.of('kubejs:succulent_pod'), Item.of('kubejs:animal_spine')], Item.of('kubejs:plant_spine'), 'biomancy:organ', 30).id('kubejs:plant_spine')
    event.recipes.biomancy.bio_forging([Item.of('kubejs:succulent_pod'), Item.of('kubejs:animal_spleen')], Item.of('kubejs:plant_spleen'), 'biomancy:organ', 30).id('kubejs:plant_spleen')
    event.recipes.biomancy.bio_forging([Item.of('kubejs:succulent_pod'), Item.of('kubejs:animal_appendix')], Item.of('kubejs:plant_appendix'), 'biomancy:organ', 30).id('kubejs:plant_appendix')
    event.recipes.biomancy.bio_forging([Item.of('kubejs:succulent_pod'), Item.of('kubejs:animal_intestine')], Item.of('kubejs:plant_intestine'), 'biomancy:organ', 30).id('kubejs:plant_intestine')
})
