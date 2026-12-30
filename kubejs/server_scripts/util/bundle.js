// priority: 1000

/**
 * 只读取首项，不取出物品；空袋或首项为空时返回 null。
 * @param {Internal.ItemStack} stack
 * @returns {Internal.ItemStack | null}
 */
function PeekBundleItem(stack) {
    let nbt = stack.getNbt()
    if (nbt == null) return null
    let items = nbt.getList('Items', TAG_COMPOUND)
    if (items.isEmpty()) return null
    let item = $ItemStack.of(items.getCompound(0).copy())
    return item.isEmpty() ? null : item
}

/**
 * 
 * @param {Internal.ItemStack} stack 
 * @returns {Optional<Internal.ItemStack>}
 */
function RemoveBundleOneStack(stack) {
    let nbt = stack.getNbt()
    if (nbt == null || !nbt.contains('Items')) return Optional.empty()

    let items = nbt.getList('Items', TAG_COMPOUND)
    if (items.isEmpty()) return Optional.empty()

    let pStack = $ItemStack.of(items.getCompound(0))
    items.remove(0)
    if (items.isEmpty()) {
        nbt.remove('Items')
    }
    return Optional.of(pStack)
}

/**
 * 按内容索引扣除物品数量，并移除耗尽的条目。
 * @param {Internal.ItemStack} stack
 * @param {number} index
 * @param {number} count
 * @returns {void}
 */
function RemoveBundleItem(stack, index, count) {
    let nbt = stack.getNbt()
    if (nbt == null || !nbt.contains('Items')) return

    let items = nbt.getList('Items', TAG_COMPOUND)
    if (index < 0 || index >= items.size()) return

    let item = $ItemStack.of(items.getCompound(index))
    item.shrink(count)
    WriteBundleItem(nbt, items, index, item)
}

/**
 * @param {Internal.CompoundTag} nbt
 * @param {Internal.ListTag} items
 * @param {number} index
 * @param {Internal.ItemStack} item
 */
function WriteBundleItem(nbt, items, index, item) {
    if (item.isEmpty()) {
        items.remove(index)
        if (items.isEmpty()) nbt.remove('Items')
    } else {
        items.set(index, item.save(new $CompoundTag()))
    }
}

/**
 * 清空收纳袋内所有物品
 * @param {Internal.ItemStack} stack
 * @returns {Internal.ItemStack[]} 被移除的物品列表
 */
function ClearBundle(stack) {
    let contents = GetBundleContents(stack)
    if (contents.length == 0) return []
    let nbt = stack.getNbt()
    if (nbt != null) nbt.remove('Items')
    return contents
}

/**
 * 
 * @param {Internal.Entity} entity 
 */
function PlayBundleRemoveSound(entity) {
    entity.playSound('item.bundle.remove_one', 0.8, 0.8 + entity.level.getRandom().nextFloat() * 0.4)
}

/**
 * 
 * @param {Internal.Entity} entity 
 */
function PlayerBundleInsertSound(entity) {
    entity.playSound('item.bundle.insert', 0.8, 0.8 + entity.level.getRandom().nextFloat() * 0.4)
}


/**
 * 读取收纳袋内容；无 NBT 时返回空数组，否则返回 Java 列表。
 * @param {Internal.ItemStack} stack
 * @returns {Internal.ItemStack[] | Internal.List<Internal.ItemStack>}
 */
function GetBundleContents(stack) {
    let nbt = stack.getNbt()
    if (nbt == null) return []
    let listTag = nbt.getList('Items', TAG_COMPOUND)
    return listTag.stream().map(
        (pTag) => $ItemStack.of(pTag)
    ).toList()
}

/**
 * 按每个物品的单件权重计算收纳袋总重量。
 * @param {Internal.ItemStack} stack
 * @param {(stack: Internal.ItemStack) => number} weightFunc
 * @returns {number}
 */
function GetBundleCountentWeight(stack, weightFunc) {
    return BundleContentsWeight(GetBundleContents(stack), weightFunc)
}

/**
 * @param {Internal.ItemStack[] | Internal.List<Internal.ItemStack>} contents
 * @param {(stack: Internal.ItemStack) => number} weightFunc
 */
function BundleContentsWeight(contents, weightFunc) {
    let weight = 0
    contents.forEach(item => weight += weightFunc(item) * item.getCount())
    return weight
}

/**
 * 
 * @param {Internal.ItemStack} stack 
 * @returns {number}
 */
function GetBundleStackWeight(stack) {
    return 64 / stack.getMaxStackSize()
}


/** @typedef {{item: Internal.ItemStack, count: number, indices: number[]}} BundleIngredientGroup */

/**
 * 按物品及 NBT 分组，记录总数和原始内容索引。
 * @param {Internal.ItemStack} stack
 * @returns {BundleIngredientGroup[]}
 */
function GetBundleIngredientGroups(stack) {
    let contents = GetBundleContents(stack)
    /** @type {BundleIngredientGroup[]} */
    let groups = []
    for (let i = 0; i < contents.length; i++) {
        let item = contents[i]
        if (item.isEmpty()) continue
        let group = groups.find(candidate => $ItemStack.isSameItemSameTags(candidate.item, item))
        if (!group) {
            group = { item: item.copyWithCount(1), count: 0, indices: [] }
            groups.push(group)
        }
        group.count += item.getCount()
        group.indices.push(i)
    }
    return groups
}

/**
 * 先验证分组快照与数量，再按原始索引扣除材料；失败时不修改内容。
 * @param {Internal.ItemStack} stack
 * @param {BundleIngredientGroup[]} groups
 * @param {number[]} amounts
 * @returns {boolean}
 */
function ConsumeBundleIngredients(stack, groups, amounts) {
    let nbt = stack.getNbt()
    if (nbt == null) return groups.every((group, i) => amounts[i] === 0)
    let items = nbt.getList('Items', TAG_COMPOUND)
    // KubeJS 会把耗尽的物品视为空值，因此以索引是否存在判断待写入项。
    let changes = []
    for (let i = 0; i < groups.length; i++) {
        let remaining = amounts[i]
        if (!Number.isInteger(remaining) || remaining < 0) return false
        for (let index of groups[i].indices) {
            if (remaining == 0) break
            if (!Number.isInteger(index) || index < 0 || index >= items.size() || index in changes) return false
            let item = $ItemStack.of(items.getCompound(index).copy())
            if (!$ItemStack.isSameItemSameTags(item, groups[i].item)) return false
            let count = Math.min(remaining, item.getCount())
            item.shrink(count)
            changes[index] = item
            remaining -= count
        }
        if (remaining > 0) return false
    }
    // 倒序写回，移除耗尽的条目时不会改变待处理的索引。
    for (let index = changes.length - 1; index >= 0; index--) {
        if (index in changes) WriteBundleItem(nbt, items, index, changes[index])
    }
    return true
}

/**
 * 按权重上限插入物品，返回实际存入数量；不扣除传入堆叠。
 * @param {Internal.ItemStack} bundleStack
 * @param {Internal.ItemStack} insertedStack
 * @param {number} maxWeight
 * @param {(stack: Internal.ItemStack) => number} weightFunc
 * @returns {number}
 */
function AddItemIntoBundle(bundleStack, insertedStack, maxWeight, weightFunc) {
    if (insertedStack.isEmpty() || !insertedStack.getItem().canFitInsideContainerItems()) return 0

    let contents = GetBundleContents(bundleStack)
    let currentWeight = BundleContentsWeight(contents, weightFunc)
    let insertedWeight = weightFunc(insertedStack)
    if (insertedWeight <= 0 || currentWeight >= maxWeight) return 0
    let insertCount = Math.floor(Math.min(insertedStack.getCount(), (maxWeight - currentWeight) / insertedWeight))
    if (insertCount <= 0) return 0

    let nbt = bundleStack.getOrCreateTag()
    let items = nbt.getList('Items', TAG_COMPOUND)
    if (!nbt.contains('Items')) nbt.put('Items', /** @type {Internal.ListTag & Internal.Tag} */ (items))
    let remainder = insertedStack.copyWithCount(insertCount)
    for (let i = 0; i < contents.length && !remainder.isEmpty(); i++) {
        let matchItem = contents[i]
        if (!$ItemStack.isSameItemSameTags(matchItem, remainder)) continue
        let mergeCount = Math.min(remainder.getCount(), matchItem.getMaxStackSize() - matchItem.getCount())
        if (mergeCount <= 0) continue
        matchItem.grow(mergeCount)
        items.set(i, matchItem.save(new $CompoundTag()))
        remainder.shrink(mergeCount)
    }
    while (!remainder.isEmpty()) {
        let stackCount = Math.min(remainder.getCount(), remainder.getMaxStackSize())
        items.add(0, remainder.copyWithCount(stackCount).save(new $CompoundTag()))
        remainder.shrink(stackCount)
    }
    return insertCount
}
