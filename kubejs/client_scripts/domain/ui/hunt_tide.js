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
    /** @type {ReturnType<typeof sprite>[]} */
    let marks
    let units = -1
    let shown = false
    let idle = 0
    let flash = 0
    let bright = -1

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

    function mount() {
        let root = new UIElement()
        root.getLayout().widthPercent(100).heightPercent(100)
        root.setAllowHitTest(false)
        panel = sprite(root, 'panel', 8, 10, 118, 22)
        fill = sprite(panel, 'fill', 22, 9, 1, 4)
        marks = []
        for (let i = 0; i < 3; i++) marks.push(sprite(panel, 'node-' + i, 43 + i * 28, 3, 15, 15))
        MAAHud.mount(id, new ModularUI(UI.of(root)))
        MAAHud.setVisible(id, false)
        shown = false
    }

    function paint() {
        let prefix = route == 'headhunter' ? '' : route + '_'
        image(panel, prefix + 'rail')
        image(fill, prefix + 'fill')
        let progress = flash && bright == 2 ? 3 * node : units
        fill.setVisible(progress > 0)
        fill.getLayout().width(Math.max(1, Math.round(28 * progress / node)))
        let next = Math.floor(progress / node)
        for (let i = 0; i < 3; i++) {
            let state = i < next ? 'lit' : i == next ? 'next' : 'cold'
            image(marks[i], prefix + i + '_' + (flash && bright == i ? 'flash' : state))
        }
    }

    NetworkEvents.dataReceived(id, event => {
        route = String(event.data.getString('route'))
        units = event.data.getInt('units')
        bright = event.data.getInt('node') - 1
        flash = shown && bright >= 0 ? 10 : 0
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
