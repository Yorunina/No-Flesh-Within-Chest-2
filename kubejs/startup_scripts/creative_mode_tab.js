// priority: 999
StartupEvents.modifyCreativeTab('kubejs:tab', event => {
	event.setIcon('kubejs:heart')
	event.setDisplayName('No Flesh Within Chest')
	event.remove('kubejs:wrench')
	event.add([
		'mbd2:eternal_altar', 'mbd2:growth_vat', 'mbd2:mantle_energy_extractor',
		'mbd2:organ_processing_table', 'mbd2:stress_extract', 'mbd2:world_computer'
	])
	event.add(['maa:structure_selector', 'maa:biome_selector', 'maa:create_ore_excavation_selector'])
})
