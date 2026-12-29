// priority: 500
function InitOrganDraft() {
    const DraftScreen = Java.loadClass('com.lowdragmc.lowdraglib2.gui.holder.ModularUIScreen')
    const Hover = Java.loadClass('com.lowdragmc.lowdraglib2.gui.ui.event.HoverTooltips')
    const Drawer = Java.loadClass('com.lowdragmc.lowdraglib2.gui.util.DrawerHelper')
    const TextType = Java.loadClass('com.lowdragmc.lowdraglib2.gui.texture.TextTexture$TextType')
    const Sounds = Java.loadClass('net.minecraft.sounds.SoundEvents')
    const Sound = Java.loadClass('net.minecraft.client.resources.sounds.SimpleSoundInstance')
    const frames = ['n', 'r', 'sr', 'ssr', 'ur']
    let active = null

    function part(parent, x, y, width, height, texture) {
        let node = new UIElement()
        node.lss('position', 'absolute')
        node.getLayout().left(x).top(y).width(width).height(height)
        node.getStyle().background(texture)
        node.setAllowHitTest(false)
        parent.addChild(node)
        return node
    }

    function label(parent, x, y, width, text) {
        let ink = TextTexture.raw(text).setType(TextType.ROLL).setWidth(width).setColor(0xfff9edda | 0).setDropShadow(true)
        part(parent, x, y, width, 10, ink)
    }

    function card(root, data, i, width, height) {
        const item = Item.of(String(data.getString('id' + i)))
        const rank = data.getInt('rank' + i)
        const frame = SpriteTexture.of('kubejs:textures/gui/organ_draft/card_' + frames[rank] + '.png')
        const node = part(root, i * (width + 6), 18, width, height, frame)
        const size = Math.floor(width / 32) * 16
        let icon = new ItemStackTexture()
        icon.setItems(item)
        part(node, (width - size) / 2, Math.floor(height * 0.36 - size / 2), size, size, icon)
        label(node, 6, 8, 28, 'T' + rank)
        label(node, 5, Math.floor(height * 0.65) - 5, width - 10, item.getHoverName().getString())
        node.getStyle().opacity(0)
        node.addEventListener(UIEvents.MOUSE_ENTER, () => {
            node.getLayout().top(2)
            Client.getSoundManager().play(Sound.forUI(Sounds.BOOK_PAGE_TURN, 1.8, 0.08))
        })
        node.addEventListener(UIEvents.MOUSE_LEAVE, () => node.getLayout().top(8))
        node.addEventListener(UIEvents.HOVER_TOOLTIPS, e => {
            e.hoverTooltips = new Hover(Drawer.getItemToolTip(item), null, null, item)
        })
        node.addEventListener(UIEvents.CLICK, e => {
            if (e.button !== 0 || !active || active.screen !== Client.getCurrentScreen() || active.age < 8) return
            Client.getSoundManager().play(Sound.forUI(Sounds.AMETHYST_BLOCK_HIT, 1.15, 0.45))
            let reply = new $CompoundTag()
            reply.putString('roll', data.getString('roll'))
            reply.putInt('index', i)
            Client.player.sendData('organ_draft_pick', reply)
            Client.setCurrentScreen(null)
        })
        return age => {
            let elapsed = age - i * 2
            if (elapsed === 1) Client.getSoundManager().play(Sound.forUI(Sounds.BOOK_PAGE_TURN, 1.1 + i * 0.2, 0.18))
            let progress = Math.max(0, Math.min(1, elapsed / 4))
            node.getStyle().opacity(progress)
            node.getLayout().top(8 + (1 - progress) * 10)
            node.setAllowHitTest(age >= 8)
        }
    }

    function dispose() {
        if (!active) return
        let ui = active.screen.getModularUI()
        active = null
        if (!ui.isRemoved()) ui.onRemoved()
    }

    ClientEvents.loggedOut(dispose)
    ClientEvents.tick(() => {
        if (!active) return
        if (Client.getCurrentScreen() !== active.screen) return dispose()
        if (active.age >= 8) return
        active.age++
        active.cards.forEach(update => update(active.age))
    })

    NetworkEvents.dataReceived('organ_draft_open', event => {
        if (!Client.player || Client.getCurrentScreen() != null) return
        dispose()
        let win = Client.window
        let width = Math.floor(Math.min(132, (win.guiScaledWidth - 24) / 3, (win.guiScaledHeight - 24) * 132 / 202))
        let height = Math.round(width * 202 / 132)
        let root = new UIElement()
        root.getLayout().width(width * 3 + 12).height(height + 18)
        let cards = []
        for (let i = 0; i < 3; i++) cards.push(card(root, event.data, i, width, height))
        let screen = new DraftScreen(new ModularUI(UI.of(root)), Text.translatable('organ_draft.name'))
        active = { screen: screen, cards: cards, age: 0 }
        Client.setCurrentScreen(screen)
    })
}

InitOrganDraft()
