// priority: 500

BlockEvents.rightClicked('playershells:shell_forge', event => {
    if (!$Hunt.isGateway(event.level, event.block.pos)) return
    if (event.hand == 'main_hand') {
        let sneaking = event.player.isShiftKeyDown()
        if (!sneaking && event.item.id == 'kubejs:hunt_starter_bag') return OpenHuntStarterBag(event)
        let returning = $Hunt.isExitKey(event.item)
        if ($Hunt.leave(event.player, sneaking) && returning) HuntFilterExit(event.player)
    }
    event.cancel()
})

const HuntBackpackCapability = Java.loadClass('net.p3pp3rf1y.sophisticatedbackpacks.api.CapabilityBackpackWrapper').BACKPACK_WRAPPER_CAPABILITY

/** @param {Player} player */
function HuntFilterExit(player) {
    let seen = new Set()
    let menu = player.inventoryMenu
    HuntFilterSlots(player.getInventory(), seen)
    HuntFilterSlots(player.getEnderChestInventory(), seen)
    HuntFilterSlots(player.chestCavityInstance.inventory, seen)
    HuntFilterSlots(menu.getCraftSlots(), seen)
    let held = menu.getCarried()
    let filtered = HuntExitStack(held, seen)
    if (held !== filtered) menu.setCarried(filtered)
    let curios = GetCuriosInventoryCap(/** @type {Player & Internal.Entity} */ (player))
    if (curios) {
        for (let slot of curios.getCurios().values()) {
            HuntFilterSlots(slot.getStacks(), seen)
            HuntFilterSlots(slot.getCosmeticStacks(), seen)
        }
    }
    menu.broadcastChanges()
}

/**
 * @param {Pick<Internal.Inventory, 'getSlots' | 'getStackInSlot' | 'setStackInSlot'>} handler
 * @param {Set<string>} seen
 */
function HuntFilterSlots(handler, seen) {
    for (let i = 0; i < handler.getSlots(); i++) {
        let stack = handler.getStackInSlot(i)
        let filtered = HuntExitStack(stack, seen)
        if (stack !== filtered) handler.setStackInSlot(i, filtered)
    }
}

/**
 * @param {Internal.ItemStack} stack
 * @param {Set<string>} seen
 */
function HuntExitStack(stack, seen) {
    if (stack.isEmpty()) return stack
    if (stack.hasTag('kubejs:hunt_exit_forbidden')) return Item.empty
    let nbt = stack.getNbt()
    if (!nbt) return stack
    if (nbt.contains('contentsUuid')) {
        let cap = stack.getCapability(HuntBackpackCapability)
        if (cap.isPresent()) {
            let bag = cap.resolve().get()
            let id = String(bag.getContentsUuid())
            if (!seen.has(id)) {
                seen.add(id)
                HuntFilterSlots(bag.getInventoryHandler(), seen)
            }
        }
    }
    if (!nbt.contains('Items') && !nbt.contains('BlockEntityTag')) return stack
    let copy = stack.copy()
    let data = copy.getNbt()
    let changed = HuntFilterContents(data, seen)
    if (data.contains('BlockEntityTag') && HuntFilterContents(data.getCompound('BlockEntityTag'), seen)) changed = true
    return changed ? copy : stack
}

/**
 * @param {Internal.CompoundTag} data
 * @param {Set<string>} seen
 */
function HuntFilterContents(data, seen) {
    let items = data.getList('Items', TAG_COMPOUND)
    let changed = false
    for (let i = items.size() - 1; i >= 0; i--) {
        let row = items.getCompound(i)
        let stack = $ItemStack.of(row)
        if (stack.isEmpty()) continue
        let filtered = HuntExitStack(stack, seen)
        if (stack === filtered) continue
        if (filtered.isEmpty()) items.remove(i)
        else row.put('tag', /** @type {Internal.CompoundTag & Internal.Tag} */ (filtered.getNbt()))
        changed = true
    }
    if (changed && items.isEmpty()) data.remove('Items')
    return changed
}
