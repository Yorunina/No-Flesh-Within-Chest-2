// priority: 1000

const RogueHuntEntry = new $PositionReference(new BlockPos(8, 64, 8), Direction.SOUTH, new ResourceLocation('kubejs', 'rogue_hunt'))
$Hunt.setEntry(RogueHuntEntry)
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
    const pack = fake.getInventory()
    pack.setItem(0, Item.of('minecraft:bread', 8))
    pack.setItem(1, Item.of('minecraft:stick', 4))
    pack.setItem(2, Item.of('minecraft:cobblestone', 6))
    pack.setItem(3, Item.of('kubejs:undead_hunt_incense'))
    pack.setItem(4, Item.of('kubejs:rank_savings_jar'))
    pack.setItem(5, Item.of('chestcavity:chest_opener'))
    pack.setItem(6, Item.of(/** @type {Special.Item} */ ('kubejs:basic_necklace')))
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

StartupEvents.registry('item', event => {
    for (let id of ['xp_necklace', 'basic_necklace', 'headhunter_necklace', 'anatomist_necklace', 'challenger_necklace']) {
        event.create('kubejs:' + id)
            .texture('kubejs:item/curios/' + id)
            .maxStackSize(1)
            .attachCapability(CuriosCapabilityBuilder.CURIOS.itemStack()
                .canEquip(() => true)
                .canUnequip(() => true))
            .tag('curios:necklace')
    }
})
