// priority: 500
function InitOrganEffectOverlay() {
    if (typeof MAAHud === 'undefined' || MAAHud == null ||
        typeof UIElement === 'undefined' || typeof ModularUI === 'undefined' ||
        typeof UI === 'undefined' || typeof SpriteTexture === 'undefined' ||
        typeof ItemStackTexture === 'undefined' || typeof TextTexture === 'undefined') {
        return
    }

    const HUD_ID = 'organ_effect_overlay'
    const SYNC_CHANNEL = 'organ_effect_sync'
    const BG_TEXTURE = 'kubejs:textures/gui/hud/organ_effect_ui.png'
    const SNAPSHOT_KEY = 'ribcage.client.organ_effect_sync.v1'
    const SLOT_COUNT = 5
    const PANEL_WIDTH = 99
    const PANEL_HEIGHT = 22
    const SLOT_SIZE = 14
    const SLOT_STEP = 19
    const SLOT_LEFT = 5
    const SLOT_TOP = 4
    const WIDE_MIN_WIDTH = 422
    const NARROW_BOTTOM = 42
    const TextType = Java.loadClass('com.lowdragmc.lowdraglib2.gui.texture.TextTexture$TextType')

    let panel = null
    let slots = []
    let lastWidth = 0
    let lastHeight = 0

    function child(parent, id) {
        let node = new UIElement()
        if (id) node.setId(id)
        node.lss('position', 'absolute')
        node.setOverflowVisible(true)
        node.setAllowHitTest(false)
        parent.addChild(node)
        return node
    }

    function windowSize() {
        if (typeof Client === 'undefined' || !Client || !Client.window) {
            return { width: 0, height: 0 }
        }
        return {
            width: Number(Client.window.guiScaledWidth || 0),
            height: Number(Client.window.guiScaledHeight || 0)
        }
    }

    function positionPanel(width, height) {
        if (!panel || !width || width <= 0) return
        lastWidth = width
        lastHeight = height || 0
        let narrow = width < WIDE_MIN_WIDTH
        let rightOffset = narrow ? 4 : Math.max(4, Math.round(width * 0.04))
        let bottomOffset = narrow ? NARROW_BOTTOM : 0
        if (height > 0 && bottomOffset + PANEL_HEIGHT > height - 4) {
            bottomOffset = Math.max(0, height - PANEL_HEIGHT - 4)
        }
        panel.getLayout().right(rightOffset).bottom(bottomOffset)
    }

    function resolveItem(itemId) {
        if (!itemId) return null
        try {
            let stack = Item.of(String(itemId))
            if (stack && !stack.isEmpty()) return stack
        } catch (e) {
            return null
        }
        return null
    }

    function normalizeEffects(effects) {
        let indexed = []
        if (Array.isArray(effects)) {
            for (let i = 0; i < effects.length; i++) {
                let entry = effects[i]
                if (!entry) continue
                indexed.push({
                    idx: i,
                    itemId: String(entry.itemId || ''),
                    customText: String(entry.customText || ''),
                    visible: Boolean(entry.visible),
                    overlay: Boolean(entry.overlay),
                    priority: Number(entry.priority || 0)
                })
            }
            indexed.sort((a, b) => (b.priority - a.priority) || (a.idx - b.idx))
        }
        let result = []
        let limit = Math.min(SLOT_COUNT, indexed.length)
        for (let i = 0; i < limit; i++) {
            let e = indexed[i]
            result.push({
                itemId: e.itemId,
                customText: e.customText,
                visible: e.visible,
                overlay: e.overlay,
                priority: e.priority
            })
        }
        return result
    }

    function loadSnapshot() {
        let raw = global[SNAPSHOT_KEY]
        if (raw == null) return []
        try {
            let parsed = JSON.parse(String(raw))
            return Array.isArray(parsed) ? parsed : []
        } catch (e) {
            return []
        }
    }

    function saveSnapshot(effects) {
        let normalized = normalizeEffects(effects)
        global[SNAPSHOT_KEY] = JSON.stringify(normalized)
        return normalized
    }

    function clearSnapshot() {
        delete global[SNAPSHOT_KEY]
    }

    function mount() {
        let root = new UIElement()
        root.setId('organ-effect-root')
        root.getLayout().widthPercent(100).heightPercent(100)
        root.setOverflowVisible(true)
        root.setAllowHitTest(false)

        panel = child(root, 'organ-effect-panel')
        panel.getLayout().width(PANEL_WIDTH).height(PANEL_HEIGHT).right(4).bottom(0)
        panel.getStyle().background(SpriteTexture.of(BG_TEXTURE))
        let size = windowSize()
        positionPanel(size.width, size.height)

        slots = []
        for (let i = 0; i < SLOT_COUNT; i++) {
            let x = SLOT_LEFT + SLOT_STEP * i

            let icon = child(panel, 'effect-slot-' + i)
            let item = new ItemStackTexture()
            icon.getLayout().left(x).top(SLOT_TOP).width(SLOT_SIZE).height(SLOT_SIZE)
            icon.getStyle().background(item)
            icon.setVisible(false)

            let badge = child(panel, 'effect-text-' + i)
            let text = TextTexture.raw('').setType(TextType.RIGHT).setWidth(0).setColor(-1).setDropShadow(true)
            badge.getLayout().left(x - 4).top(12).width(19).height(9)
            badge.getStyle().background(text).zIndex(10)
            badge.setVisible(false)

            slots.push({ icon: icon, item: item, badge: badge, text: text })
        }

        MAAHud.mount(HUD_ID, new ModularUI(UI.of(root)))
        MAAHud.setVisible(HUD_ID, false)
    }

    function apply(effects) {
        if (!panel || !MAAHud.has(HUD_ID)) mount()
        let size = windowSize()
        if (size.width > 0 && (size.width !== lastWidth || size.height !== lastHeight)) {
            positionPanel(size.width, size.height)
        }
        let any = false
        let list = Array.isArray(effects) ? effects : []
        for (let i = 0; i < SLOT_COUNT; i++) {
            let slot = slots[i]
            let effect = i < list.length ? list[i] : null
            let stack = effect && effect.visible ? resolveItem(effect.itemId) : null
            let show = stack != null
            let label = show && effect.overlay && effect.customText ? String(effect.customText) : ''
            slot.item.setItems(show ? stack : Item.of('minecraft:air'))
            slot.icon.setVisible(show)
            slot.text.setRawText(label)
            slot.badge.setVisible(label.length > 0)
            if (show) any = true
        }
        MAAHud.setVisible(HUD_ID, any)
    }

    ClientEvents.loggedIn(() => {
        apply(loadSnapshot())
    })

    ClientEvents.loggedOut(() => {
        clearSnapshot()
        panel = null
        slots = []
        lastWidth = 0
        lastHeight = 0
        MAAHud.unmount(HUD_ID)
    })

    ClientEvents.tick(() => {
        if (!panel || !MAAHud.has(HUD_ID)) return
        let size = windowSize()
        if (size.width > 0 && (size.width !== lastWidth || size.height !== lastHeight)) {
            positionPanel(size.width, size.height)
        }
    })

    NetworkEvents.dataReceived(SYNC_CHANNEL, event => {
        if (!event || !event.data) return
        let tags = event.data.getList('effects', 10)
        let incoming = []
        let len = tags.size()
        for (let i = 0; i < len; i++) {
            let tag = tags.get(i)
            incoming.push({
                itemId: String(tag.getString('itemId')),
                customText: String(tag.getString('customText')),
                visible: Boolean(tag.getBoolean('visible')),
                overlay: Boolean(tag.getBoolean('overlay')),
                priority: Number(tag.getInt('priority'))
            })
        }
        apply(saveSnapshot(incoming))
    })

    if (typeof Client !== 'undefined' && Client.player != null) {
        apply(loadSnapshot())
    }
}

InitOrganEffectOverlay()
