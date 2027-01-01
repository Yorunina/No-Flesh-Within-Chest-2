// priority: 500
NetworkEvents.dataReceived('supply_draft_open', event => {
    const data = event.data
    const cards = []
    for (let i = 0; i < data.getInt('n'); i++) {
        let card = data.getCompound('card' + i)
        let kind = String(card.getString('kind'))
        let items = []
        for (let j = 0; j < card.getInt('size'); j++) {
            items.push($ItemStack.of(card.getCompound('item' + j)))
        }
        let main = items[0]
        let lines = items.map(stack => {
            let name = stack.getHoverName().getString() + (stack.count > 1 ? ' ×' + stack.count : '')
            if (kind != 'ration' && kind != 'meal') return name
            let food = stack.getFoodProperties(/** @type {Internal.LocalPlayer & Internal.LivingEntity} */ (Client.player))
            let effects = food && food.getEffects()
            if (!effects || effects.isEmpty()) return name
            let effect = effects.get(0).getFirst()
            return name + ' · ' + Text.translatable(effect.getDescriptionId()).getString()
        })
        if (main.getMaxDamage() > 0) {
            lines.push(Text.translatable('hunt_supply.durability', String(main.getMaxDamage() - main.getDamageValue()), String(main.getMaxDamage())).getString())
        }
        if (kind == 'weapon' && main.getNbt() && main.getNbt().contains('preForgeType')) {
            lines.push(Text.translatable('hunt_supply.reforge').getString())
        }
        main.setCount(1)
        cards.push({
            item: main, lines: lines,
            badge: Text.translatable('hunt_supply.' + kind).getString(),
            frame: 'kubejs:textures/gui/hunt_supply/' + kind + '.png'
        })
    }
    const title = Text.translatable('rc_organ_draft.spec', String(cards.length), '1')
    OpenRewardDraft(cards, 1, title, data.getString('roll'))
})
