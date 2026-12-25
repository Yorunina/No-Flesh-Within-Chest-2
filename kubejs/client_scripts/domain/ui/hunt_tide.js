// priority: 500
;(() => {

    const id = 'hunt_tide'
    const base = 'kubejs:textures/gui/hud/hunt_tide/'
    const node = 1200
    const sprites = new Map()
    let route = ''
    /** @type {ReturnType<typeof sprite>} */
    let panel
    /** @type {ReturnType<typeof sprite>} */
    let fill
    /** @type {ReturnType<typeof sprite>} */
    let rail
    /** @type {ReturnType<typeof sprite>} */
    let pendant
    let screenHeight = 0
    let railLength = 0
    /** @type {ReturnType<typeof sprite>[]} */
    let marks
    let units = -1
    let shown = false
    let idle = 0
    let flash = 0
    let brightEvent = -1
    let brightBag = -1

    function image(element, key) {
        if (!sprites.has(key)) sprites.set(key, SpriteTexture.of(base + key + '.png'))
        element.getStyle().background(sprites.get(key))
    }

    function sprite(parent, name, x, y, w, h) {
        let part = new UIElement()
        part.setId('tide-' + name)
        part.lss('position', 'absolute')
        part.setAllowHitTest(false)
        part.getLayout().left(x).top(y).width(w).height(h)
        parent.addChild(part)
        return part
    }

    /** @param {number} height */
    function position(height) {
        screenHeight = height
        let step = Math.max(16, Math.min(24, Math.floor((height - 80) / marks.length)))
        railLength = step * marks.length
        let bottom = 10 + railLength
        let total = bottom + 22
        panel.getLayout().top(Math.floor((height - total) / 2)).height(total)
        rail.getLayout().height(railLength)
        pendant.getLayout().top(bottom)
        for (let i = 0; i < marks.length; i++) {
            marks[i].getLayout().top(bottom - step * (i + 1) - (i % 2 == 0 ? 6 : 7))
        }
    }

    function mount() {
        let root = new UIElement()
        root.getLayout().widthPercent(100).heightPercent(100)
        root.setAllowHitTest(false)
        panel = sprite(root, 'panel', 6, 0, 22, 1)
        rail = sprite(panel, 'rail', 7, 10, 8, 1)
        fill = sprite(panel, 'fill', 9, 10, 4, 1)
        pendant = sprite(panel, 'pendant', 0, 0, 22, 22)
        marks = []
        for (let i = 0; i < 3; i++) {
            marks.push(sprite(panel, 'bag-' + i, 6, 0, 11, 12))
            marks.push(sprite(panel, 'node-' + i, 4, 0, 15, 15))
        }
        position(Client.window.guiScaledHeight)
        MAAHud.mount(id, new ModularUI(UI.of(root)))
        MAAHud.setVisible(id, false)
        shown = false
    }

    function paint() {
        let prefix = route == 'headhunter' ? '' : route + '_'
        image(rail, prefix + 'rail')
        image(pendant, prefix + 'pendant')
        image(fill, prefix + 'fill')
        let progress = flash && brightEvent == marks.length - 1 ? 3 * node : units
        fill.setVisible(progress > 0)
        let filled = Math.max(1, Math.round(railLength * progress / (3 * node)))
        fill.getLayout().top(10 + railLength - filled).height(filled)
        let next = Math.floor(progress / (node / 2))
        for (let i = 0; i < marks.length; i++) {
            let key = i % 2 == 0 ? 'bag' : prefix + Math.floor(i / 2)
            let state = i < next ? 'lit' : i == next ? 'next' : 'cold'
            if (flash && (brightEvent == i || brightBag == i)) state = 'flash'
            image(marks[i], key + '_' + state)
        }
    }

    NetworkEvents.dataReceived(id, event => {
        route = String(event.data.getString('route'))
        units = event.data.getInt('units')
        brightEvent = event.data.getInt('node') * 2 - 1
        brightBag = event.data.getInt('bag') * 2 - 2
        flash = shown && (brightEvent >= 0 || brightBag >= 0) ? 10 : 0
        if (units < 0) {
            if (panel) MAAHud.setVisible(id, false)
            shown = false
            return
        }
        if (!panel || !MAAHud.has(id)) mount()
        idle = 0
        panel.getStyle().opacity(1)
        paint()
    })

    ClientEvents.tick(() => {
        if (units < 0 || !Client.player) return
        if (!MAAHud.has(id)) {
            mount()
            paint()
        }
        let win = Client.window
        if (screenHeight != win.guiScaledHeight) {
            position(win.guiScaledHeight)
            paint()
        }
        let visible = Client.screen == null && win.guiScaledWidth >= 320 && win.guiScaledHeight >= 180 && !$HuntTideView.gateVisible()
        if (visible != shown) {
            shown = visible
            MAAHud.setVisible(id, shown)
        }
        if (flash > 0 && --flash == 0) paint()
        if (shown && idle < 240 && ++idle == 240) panel.getStyle().opacity(0.55)
    })

    ClientEvents.loggedOut(() => {
        units = -1
        shown = false
        panel = null
        MAAHud.unmount(id)
    })
})()
