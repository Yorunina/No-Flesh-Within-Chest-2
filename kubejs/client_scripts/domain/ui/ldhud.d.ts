interface LDHudNode {
    panel(id: string): LDHudNode
    image(id: string): LDHudNode
    progress(id: string): LDHudNode
    item(id: string): LDHudNode
    text(id: string): LDHudNode
    size(width: number, height: number): this
    anchor(corner: 'top_left' | 'top_right' | 'bottom_left' | 'bottom_right'): this
    pos(x: number, y: number): this
    align(side: 'left' | 'right' | 'center'): this
    color(hex: string): this
    shadow(enabled: boolean): this
    texture(path: string): this
    opacity(value: number): this
    visible(value: boolean): this
    fill(fraction: number, vertical: boolean): this
    showItem(id: string | null): boolean
    showText(text: string | null): void
    raw<T = unknown>(): T
}
interface LDHudView<T> {
    build(create: (root: LDHudNode) => void): void
    onUpdate(paint: (view: LDHudView<T>, model: T, restored: boolean) => void): void
    onResize(layout: (view: LDHudView<T>, width: number, height: number) => void): void
    onTick(tick: (view: LDHudView<T>) => void): void
    node(id: string): LDHudNode
    update(model: T): void
    visible(value: boolean): void
    shown(): boolean
    remove(): void
}
declare const LDHud: { create<T = any>(id: string): LDHudView<T> }
