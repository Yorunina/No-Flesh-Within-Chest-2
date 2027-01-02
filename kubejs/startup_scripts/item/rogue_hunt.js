// priority: 1000

const RogueHuntEntry = new $PositionReference(new BlockPos(8, 64, 8), Direction.SOUTH, new ResourceLocation('kubejs', 'rogue_hunt'))
$Hunt.setEntry(RogueHuntEntry, new ResourceLocation('kubejs', 'hunt_exit_keys'))
Java.loadClass('net.yorunina.maa.quest.ChapterAccess').restrict($Hunt.TYPE, '355D9D3213C9B000')
const RogueHuntEnterOption = new ResourceLocation('maa', 'enter_rogue_hunt')
const RogueHuntSavingsJarSlotUUID = $UUID.fromString('8f3c1a6e-2b94-4d71-9c08-5e7a1b4d6f20')

/**
 * @param {Internal.ServerLevel} level
 * @returns {Internal.CompoundTag}
 */
function CreateRogueHuntPlayerData(level) {
    let fake = $FakePlayerFactory.get(level, new $GameProfile($UUID.randomUUID(), 'PlayerShells'))
    let curiosCap = fake.getCapability($CuriosCapability.INVENTORY)
    if (curiosCap.isPresent()) {
        curiosCap.resolve().get().addPermanentSlotModifier('savings_jar', RogueHuntSavingsJarSlotUUID, 'RogueHuntSavingsJar', 1, $Operation.ADDITION)
    }
    // 只随新建的猎体保存；续局从原有身体读取，永不补发。
    fake.getInventory().setItem(0, Item.of('kubejs:hunt_starter_bag'))
    let playerData = fake.saveWithoutId(new $CompoundTag())
    playerData.putInt('playerGameType', 2)
    playerData.putInt('previousPlayerGameType', 0)
    playerData.putBoolean('infLifeShell', false)
    playerData.putString('playerType', $Hunt.TYPE)
    return playerData
}

$ShellSelectionHooks.registerOption(RogueHuntEnterOption, 'menu.kubejs.rogue_hunt.enter',
    player => String(player.level.dimension) == 'minecraft:overworld',
    (player, source) => $Hunt.enter(player, source, CreateRogueHuntPlayerData),
    RogueHuntEntry)

global.HuntSequences = {
    basic:       ['fine:31', 'random:31', 'rare:31', 'random:31', 'epic:31', 'rare:42'],
    headhunter:  ['fine:31', 'fine:41',   'rare:31', 'random:41', 'epic:31', 'gate:52'],
    challenger:  ['fine:31', 'gate:31',   'rare:31', 'gate:41',   'epic:31', 'gate:52'],
    thorn:       ['fine:41', 'rose:31',   'rare:41', 'random:31', 'epic:41', 'rare:42'],
    escapement:  ['fine:41', 'machine:41','rare:41', 'factory:41','epic:41', 'rare:42'],
    astrolabe:   ['fine:41', 'random:41', 'rare:51', 'random:41', 'epic:51', 'rare:52'],
    blood_pact:  ['fine:41', 'gate:41',   'rare:41', 'gate:52',   'epic:51', 'gate:52']
}

global.HuntGateBags = { web: 'infected', cinder: 'nether', coven: 'magic' }

const HuntGateRandom = Java.loadClass('net.minecraft.util.RandomSource')
const HuntGateVariants = {
    web: ['web', 'grave'], cinder: ['cinder', 'ignited'], coven: ['coven', 'cult']
}
const HuntGateMaterials = {
    grave: 'graveyard:dark_iron_ingot', ignited: 'cataclysm:black_steel_ingot', cult: 'ars_nouveau:source_gem'
}

global.HuntGateName = (key, stage) => key + ['_start', '', '_end'][stage - 1]

global.HuntGateInfo = (theme, seed, round, stage) => {
    const variants = HuntGateVariants[theme]
    const random = HuntGateRandom.create(seed * 48271 + round * 104729)
    const key = variants[random.nextInt(variants.length)]
    const material = HuntGateMaterials[key]
    return {
        name: global.HuntGateName(key, stage), crystals: stage == 3 ? 2 : 1,
        item: material || 'lightmanscurrency:coin_copper', count: (material ? [2, 3, 5] : [8, 15, 30])[stage - 1]
    }
}

StartupEvents.registry('item', event => {
    event.create('kubejs:hunt_starter_bag')
        .texture('kubejs:item/tools/hunt_starter_bag')
        .maxStackSize(1)
        .tooltip(Text.translatable('hunt.kubejs.tip.starter_bag').gray())

    for (let id of ['xp_necklace', 'basic_necklace', 'headhunter_necklace', 'anatomist_necklace', 'challenger_necklace',
        'thorn_necklace', 'escapement_necklace', 'astrolabe_necklace', 'blood_pact_necklace']) {
        event.create('kubejs:' + id)
            .texture('kubejs:item/curios/' + id)
            .maxStackSize(1)
            .attachCapability(CuriosCapabilityBuilder.CURIOS.itemStack()
                .canEquip(() => true)
                .canUnequip(() => true))
            .tag('curios:necklace')
    }
})
