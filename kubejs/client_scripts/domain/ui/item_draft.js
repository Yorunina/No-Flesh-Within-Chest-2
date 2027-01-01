// priority: 600
/** @typedef {{item: Internal.ItemStack, frame?: string, badge?: string, lines?: string[]}} DraftCard */
const OpenItemDraft = InitItemDraft()

function InitItemDraft() {
    const DraftScreen = Java.loadClass('com.lowdragmc.lowdraglib2.gui.holder.ModularUIScreen')
    const Hover = Java.loadClass('com.lowdragmc.lowdraglib2.gui.ui.event.HoverTooltips')
    const Drawer = Java.loadClass('com.lowdragmc.lowdraglib2.gui.util.DrawerHelper')
    const TextType = Java.loadClass('com.lowdragmc.lowdraglib2.gui.texture.TextTexture$TextType')
    const Rect = Java.loadClass('com.lowdragmc.lowdraglib2.gui.texture.ColorRectTexture')
    const Border = Java.loadClass('com.lowdragmc.lowdraglib2.gui.texture.ColorBorderTexture')
    const Sounds = Java.loadClass('net.minecraft.sounds.SoundEvents')
    const Sound = Java.loadClass('net.minecraft.client.resources.sounds.SimpleSoundInstance')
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
        return ink
    }

    function submit() {
        const draft = active
        Client.setCurrentScreen(null)
        draft.onPick(draft.picks.slice())
    }

    function confirmation(root, width, y, required) {
        let button = part(root, Math.floor((width - 112) / 2), y, 112, 20, new Rect(0xff484544 | 0))
        let ink = label(button, 4, 5, 104, '')
        button.addEventListener(UIEvents.CLICK, e => {
            if (e.button === 0 && active && active.screen === Client.getCurrentScreen() && active.picks.length == required) submit()
        })
        return count => {
            button.setAllowHitTest(count == required)
            button.getStyle().background(new Rect(count == required ? 0xff32763b | 0 : 0xff484544 | 0))
            ink.setRawText(Text.translatable('kubejs.item_draft.confirm', String(count), String(required)).getString())
        }
    }

    /** @param {Parameters<typeof part>[0]} root @param {DraftCard} entry @param {number} i @param {number} width @param {number} height */
    function card(root, entry, i, width, height) {
        const item = entry.item
        const frame = entry.frame ? SpriteTexture.of(entry.frame) : new Rect(0xff282534 | 0)
        const node = part(root, i * (width + 6), 18, width, height, frame)
        const size = Math.floor(width / 32) * 16
        let icon = new ItemStackTexture()
        icon.setItems(item)
        part(node, (width - size) / 2, Math.floor(height * 0.36 - size / 2), size, size, icon)
        if (entry.badge) label(node, 6, 8, width - 12, entry.badge)
        const lines = entry.lines || [item.getHoverName().getString()]
        lines.forEach((line, index) => {
            let top = Math.floor(height * 0.65) - 5 + index * Math.max(10, Math.floor(height * 0.075))
            label(node, 5, top, width - 10, line)
        })
        let mark = part(node, 0, 0, width, height, new Border(2, 0xff96ec74 | 0))
        mark.getStyle().opacity(0)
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
            if (e.button !== 0 || !active || active.screen !== Client.getCurrentScreen() || active.age < active.ready) return
            let picks = active.picks
            let pos = picks.indexOf(i)
            if (pos >= 0) picks.splice(pos, 1)
            else if (picks.length < active.required) picks.push(i)
            else return
            Client.getSoundManager().play(Sound.forUI(Sounds.AMETHYST_BLOCK_HIT, 1.15, 0.45))
            if (!active.confirm) return submit()
            mark.getStyle().opacity(pos >= 0 ? 0 : 1)
            active.confirm(picks.length)
        })
        return age => {
            let elapsed = age - i * 2
            if (elapsed === 1) Client.getSoundManager().play(Sound.forUI(Sounds.BOOK_PAGE_TURN, 1.1 + i * 0.2, 0.18))
            let progress = Math.max(0, Math.min(1, elapsed / 4))
            node.getStyle().opacity(progress)
            node.getLayout().top(8 + (1 - progress) * 10)
            node.setAllowHitTest(age >= active.ready)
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
        if (active.age >= active.ready) return
        active.age++
        active.cards.forEach(update => update(active.age))
    })

    /**
     * @param {DraftCard[]} entries
     * @param {number} required
     * @param {Internal.MutableComponent} title
     * @param {(indices: number[]) => void} onPick
     */
    return (entries, required, title, onPick) => {
        if (!Client.player || Client.getCurrentScreen() != null) return
        dispose()
        let win = Client.window
        let n = entries.length
        if (!n || required < 1 || required > n) return
        let gap = (n - 1) * 6
        let footer = required > 1 ? 26 : 0
        let width = Math.floor(Math.min(132, (win.guiScaledWidth - gap - 12) / n, (win.guiScaledHeight - 24 - footer) * 132 / 202))
        let height = Math.round(width * 202 / 132)
        let root = new UIElement()
        let total = width * n + gap
        root.getLayout().width(total).height(height + 18 + footer)
        let cards = []
        for (let i = 0; i < n; i++) cards.push(card(root, entries[i], i, width, height))
        let confirm = required > 1 ? confirmation(root, total, height + 18, required) : null
        if (confirm) confirm(0)
        let screen = new DraftScreen(new ModularUI(UI.of(root)), title)
        active = { screen: screen, cards: cards, age: 0, ready: n * 2 + 2, required: required, onPick: onPick, picks: [], confirm: confirm }
        Client.setCurrentScreen(screen)
    }
}

/** @param {DraftCard[]} cards @param {number} m @param {Internal.MutableComponent} title @param {string} roll */
function OpenRewardDraft(cards, m, title, roll) {
    OpenItemDraft(cards, m, title, picks => {
        let reply = new $CompoundTag()
        reply.putString('roll', roll)
        reply.putInt('index', picks[0])
        if (m == 2) reply.putInt('second', picks[1])
        Client.player.sendData('item_draft_pick', reply)
    })
}
