// priority: 500
function InitOrganEffectOverlay() {
    const hud = LDHud.create('organ_effect_overlay')
    const count = 5

    hud.build(root => {
        let panel = root.panel('main').size(99, 22).anchor('bottom_right')
            .texture('kubejs:textures/gui/hud/organ_effect_ui.png')
        for (let i = 0; i < count; i++) {
            let x = 5 + i * 19
            panel.item('item_' + i).pos(x, 4).size(14, 14)
            panel.text('text_' + i).pos(x - 4, 12).size(19, 9).align('right').shadow(true)
        }
    })

    hud.onResize((view, width, height) => {
        let narrow = width < 422
        let right = narrow ? 4 : Math.max(4, Math.round(width * 0.04))
        view.node('main').pos(right, narrow ? Math.min(42, Math.max(0, height - 26)) : 0)
    })

    hud.onUpdate((view, model) => {
        let any = false
        for (let i = 0; i < count; i++) {
            let effect = model.effects[i]
            let show = view.node('item_' + i).showItem(effect && effect.visible ? effect.itemId : null)
            view.node('text_' + i).showText(show && effect.overlay ? effect.customText : '')
            if (show) any = true
        }
        view.visible(any)
    })

    NetworkEvents.dataReceived('organ_effect_sync', event => {
        let tags = event.data.getList('effects', 10)
        let effects = []
        for (let i = 0; i < tags.size(); i++) {
            let tag = tags.get(i)
            effects.push({
                itemId: String(tag.getString('itemId')),
                customText: String(tag.getString('customText')),
                visible: Boolean(tag.getBoolean('visible')),
                overlay: Boolean(tag.getBoolean('overlay'))
            })
        }
        hud.update({ effects: effects })
    })
}

InitOrganEffectOverlay()
