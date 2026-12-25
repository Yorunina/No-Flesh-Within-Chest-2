// priority: 500
function InitHuntTide() {

    const id = 'hunt_tide'
    const base = 'kubejs:textures/gui/hud/hunt_tide/'
    const node = 1200
    const sprites = new Map()
    let route = ''
    let mode = ''
    let focus = ''
    let rewards = ['', '', '']
    /** @type {Internal.CompoundTag | null} */
    let queued = null
    /** @type {ReturnType<typeof sprite>} */
    let modeIcon
    /** @type {ReturnType<typeof sprite>} */
    let focusIcon
    /** @type {ReturnType<typeof sprite>[]} */
    let previews
    /** @type {ReturnType<typeof sprite>[]} */
    let doubles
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
        modeIcon.getLayout().top(bottom + 5)
        for (let i = 0; i < previews.length; i++) {
            let y = bottom - step * (2 * i + 1)
            previews[i].getLayout().top(y - 6)
            doubles[i].getLayout().top(y + 1)
        }
        for (let i = 0; i < marks.length; i++) {
            marks[i].getLayout().top(bottom - step * (i + 1) - (i % 2 == 0 ? 6 : 7))
        }
    }

    function mount() {
        let root = new UIElement()
        root.getLayout().widthPercent(100).heightPercent(100)
        root.setAllowHitTest(false)
        panel = sprite(root, 'panel', 6, 0, 36, 1)
        rail = sprite(panel, 'rail', 7, 10, 8, 1)
        fill = sprite(panel, 'fill', 9, 10, 4, 1)
        pendant = sprite(panel, 'pendant', 0, 0, 22, 22)
        modeIcon = sprite(panel, 'mode', 23, 0, 12, 12)
        focusIcon = sprite(panel, 'focus', 21, 4, 12, 12)
        marks = []
        previews = []
        doubles = []
        for (let i = 0; i < 3; i++) {
            marks.push(sprite(panel, 'bag-' + i, 6, 0, 11, 12))
            marks.push(sprite(panel, 'node-' + i, 4, 0, 15, 15))
            previews.push(sprite(panel, 'preview-' + i, 21, 0, 12, 12))
            doubles.push(sprite(panel, 'double-' + i, 30, 0, 6, 6))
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
        image(modeIcon, 'mode_' + mode)
        focusIcon.setVisible(route != 'basic')
        if (route != 'basic') image(focusIcon, 'preview_' + focus)
        let progress = queued ? 3 * node : units
        fill.setVisible(progress > 0)
        let filled = Math.max(1, Math.round(railLength * progress / (3 * node)))
        fill.getLayout().top(10 + railLength - filled).height(filled)
        let next = Math.floor(progress / (node / 2))
        for (let i = 0; i < marks.length; i++) {
            let index = Math.floor(i / 2)
            let key = prefix + index
            if (i % 2 == 0) {
                key = rewards[index].startsWith('bag_') ? 'bag' : 'parcel'
                image(previews[index], 'preview_' + rewards[index])
                previews[index].getStyle().opacity(i < next ? 0.68 : 1)
                let twice = mode == 'bags' && index == 2
                doubles[index].setVisible(twice)
                if (twice) image(doubles[index], 'double')
            }
            let state = i < next ? 'lit' : i == next ? 'next' : 'cold'
            if (flash && (brightEvent == i || brightBag == i)) state = 'flash'
            image(marks[i], key + '_' + state)
        }
    }

    /** @param {Internal.CompoundTag} data */
    function preview(data) {
        mode = String(data.getString('mode'))
        focus = String(data.getString('focus'))
        for (let i = 0; i < rewards.length; i++) rewards[i] = String(data.getString('slot' + i))
        queued = null
    }

    NetworkEvents.dataReceived(id, event => {
        let same = route == String(event.data.getString('route'))
        queued = null
        route = String(event.data.getString('route'))
        units = event.data.getInt('units')
        brightEvent = event.data.getInt('node') * 2 - 1
        brightBag = event.data.getInt('bag') * 2 - 2
        flash = shown && same && (brightEvent >= 0 || brightBag >= 0) ? 10 : 0
        if (units < 0) {
            if (panel) MAAHud.setVisible(id, false)
            shown = false
            return
        }
        // 满条闪光结束才切换预告；已越过下一轮首袋时直接显示新轮。
        if (same && flash && brightEvent == marks.length - 1 && brightBag != 0) queued = event.data
        else preview(event.data)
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
        if (flash > 0 && --flash == 0) {
            if (queued) preview(queued)
            paint()
        }
        if (shown && idle < 240 && ++idle == 240) panel.getStyle().opacity(0.55)
    })

    ClientEvents.loggedOut(() => {
        units = -1
        shown = false
        queued = null
        panel = null
        MAAHud.unmount(id)
    })
}

InitHuntTide()
