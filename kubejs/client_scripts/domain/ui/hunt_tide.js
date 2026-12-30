// priority: 500
function InitHuntTide() {
    const hud = LDHud.create('hunt_tide')
    const base = 'kubejs:textures/gui/hud/hunt_tide/'
    const total = 3600
    /** @typedef {{route: string, mode: string, focus: string, rewards: string[], units: number, node: number, bag: number}} TideModel */
    /** @type {TideModel | null} */
    let current = null
    /** @type {TideModel | null} */
    let queued = null
    let flash = 0
    let idle = 0
    let brightEvent = -1
    let brightBag = -1

    hud.build(root => {
        current = queued = null
        flash = idle = 0
        let panel = root.panel('main').pos(6, 0)
        panel.image('rail').pos(7, 10)
        panel.progress('fill').anchor('bottom_left').pos(9, 22)
        panel.image('pendant').size(22, 22)
        panel.image('mode').size(12, 12)
        panel.image('focus').pos(21, 4).size(12, 12)
        for (let i = 0; i < 3; i++) {
            panel.image('mark_' + (2 * i)).size(11, 12)
            panel.image('mark_' + (2 * i + 1)).size(15, 15)
            panel.image('preview_' + i).size(12, 12)
            panel.image('double_' + i).size(6, 6).texture(base + 'double.png')
        }
    })

    hud.onResize((view, width, height) => {
        let step = Math.max(16, Math.min(24, Math.floor((height - 80) / 6)))
        let bottom = 10 + step * 6
        view.node('main').size(36, bottom + 22).pos(6, Math.floor((height - bottom - 22) / 2))
        view.node('rail').size(8, step * 6)
        view.node('fill').size(4, step * 6)
        view.node('pendant').pos(0, bottom)
        view.node('mode').pos(23, bottom + 5)
        for (let i = 0; i < 3; i++) {
            let y = bottom - step * (2 * i + 1)
            view.node('preview_' + i).pos(21, y - 6)
            view.node('double_' + i).pos(30, y + 1)
            view.node('mark_' + (2 * i)).pos(6, y - 6)
            view.node('mark_' + (2 * i + 1)).pos(4, y - step - 7)
        }
        paint()
    })

    /** @param {string} id @param {string} key */
    function image(id, key) {
        return hud.node(id).texture(base + key + '.png')
    }

    function paint() {
        if (!current) return
        let prefix = current.route == 'headhunter' ? '' : current.route + '_'
        let progress = queued ? total : current.units
        let next = Math.floor(progress / 600)
        image('rail', prefix + 'rail')
        image('pendant', prefix + 'pendant')
        image('fill', prefix + 'fill').fill(progress / total, true)
        image('mode', 'mode_' + current.mode)
        hud.node('focus').visible(current.route != 'basic')
        if (current.route != 'basic') image('focus', 'preview_' + current.focus)
        for (let i = 0; i < 6; i++) {
            let index = Math.floor(i / 2)
            let key = prefix + index
            if (i % 2 == 0) {
                let reward = current.rewards[index]
                key = reward.startsWith('bag_') ? 'bag' : 'parcel'
                image('preview_' + index, 'preview_' + reward).opacity(i < next ? 0.68 : 1)
                hud.node('double_' + index).visible(current.mode == 'bags' && index == 2)
            }
            let state = i < next ? 'lit' : i == next ? 'next' : 'cold'
            if (flash && (brightEvent == i || brightBag == i)) state = 'flash'
            image('mark_' + i, key + '_' + state)
        }
    }

    hud.onUpdate((view, model, restored) => {
        queued = null
        if (model.units < 0) {
            current = null
            view.visible(false)
            return
        }
        brightEvent = model.node * 2 - 1
        brightBag = model.bag * 2 - 2
        let same = current && current.route == model.route
        flash = !restored && view.shown() && same && (brightEvent >= 0 || brightBag >= 0) ? 10 : 0
        // 满条闪光结束才切换预告；已越过下一轮首袋时直接显示新轮。
        if (flash && brightEvent == 5 && brightBag != 0) queued = model
        else current = model
        idle = 0
        view.node('main').opacity(1)
        paint()
    })

    hud.onTick(view => {
        if (!current) return
        let win = Client.window
        let shown = Client.screen == null && win.guiScaledWidth >= 320 && win.guiScaledHeight >= 180 && !$HuntTideView.gateVisible()
        view.visible(shown)
        if (flash > 0 && --flash == 0) {
            if (queued) current = queued
            queued = null
            paint()
        }
        if (shown && idle < 240 && ++idle == 240) view.node('main').opacity(0.55)
    })

    NetworkEvents.dataReceived('hunt_tide', event => {
        let data = event.data
        hud.update({
            route: String(data.getString('route')),
            mode: String(data.getString('mode')),
            focus: String(data.getString('focus')),
            rewards: [0, 1, 2].map(i => String(data.getString('slot' + i))),
            units: data.getInt('units'),
            node: data.getInt('node'),
            bag: data.getInt('bag')
        })
    })
}

InitHuntTide()
