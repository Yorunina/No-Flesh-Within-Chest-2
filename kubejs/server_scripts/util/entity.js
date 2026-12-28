// priority: 3000
/**
 * @callback isValidTarget
 * @param {Internal.BlockContainerJS}
 * @returns {Boolean}
 */
/**
 * 在某个范围内寻找符合条件的方块
 * @param {Internal.PathfinderMob} mob 
 * @param {number} searchRange 
 * @param {number} verticalSearchRange 
 * @param {number} verticalOffset 
 * @param {isValidTarget} isValidTarget
 * @returns {Internal.BlockContainerJS[]}
 */
function FindNearBlocks(mob, searchRange, verticalSearchRange, verticalOffset, isValidTarget) {
    let blockPos = mob.blockPosition().offset(0, verticalOffset, 0);
    let mutableBlockPos = BlockPos.ZERO.mutable()
    let resBlockList = []

    // Y遍历
    for (let k = 0; k <= verticalSearchRange; k = k > 0 ? -k : 1 - k) {
        // X-Z遍历
        for (let l = 0; l <= searchRange; ++l) {
            for (let i = 0; i <= l; i = i > 0 ? -i : 1 - i) {
                for (let j = i < l && i > -l ? l : 0; j <= l; j = j > 0 ? -j : 1 - j) {
                    mutableBlockPos.setWithOffset(blockPos, i, k, j)
                    let curBlock = mob.level.getBlock(mutableBlockPos.x, mutableBlockPos.y, mutableBlockPos.z)
                    if (mob.isWithinRestriction(mutableBlockPos) && isValidTarget(curBlock)) {
                        resBlockList.push(curBlock)
                    }
                }
            }
        }
    }
    return resBlockList
}


/**
 * 在前进范围内寻找符合条件的方块
 * @param {Internal.PathfinderMob} mob 
 * @param {number} searchRange 
 * @param {number} secondaryRange
 * @param {number} verticalSearchRange 
 * @param {number} verticalOffset 
 * @param {isValidTarget} isValidTarget
 * @returns {Internal.BlockContainerJS[]}
 */
function FindDirectionNearBlocks(mob, searchRange, secondaryRange, verticalSearchRange, verticalOffset, isValidTarget) {
    let blockPos = mob.blockPosition().offset(0, verticalOffset, 0);
    let mutableBlockPos = BlockPos.ZERO.mutable()
    let resBlockList = []

    // 粗略朝向方向
    let facing = mob.getHorizontalFacing()
    let dz = facing.getZ()
    let dx = facing.getX()
    // 遍历范围内的每个方块
    for (let k = 0; k <= verticalSearchRange; k = k > 0 ? -k : 1 - k) {
        // X-Z遍历
        if (dz == 0 && dx != 0) {
            // 如果Z方向为无关方向，那么X方向就是一个关键方向
            // 关键方向是优先级更高的方向
            for (let i = 0; i <= searchRange; i++) {
                // 次级范围，在寻找对应方向的方块时，对于非关键方向的视线有限
                for (let j = 0; j <= secondaryRange; j = j > 0 ? -j : 1 - j) {
                    mutableBlockPos.setWithOffset(blockPos, i * dx, k, j)
                    let curBlock = mob.level.getBlock(mutableBlockPos.x, mutableBlockPos.y, mutableBlockPos.z)
                    if (mob.isWithinRestriction(mutableBlockPos) && isValidTarget(curBlock)) {
                        resBlockList.push(curBlock)
                    }
                }
            }
        } else if (dz != 0 && dx == 0) {
            // 如果X方向为无关方向，那么Z方向就是一个关键方向
            for (let j = 0; j <= searchRange; j++) {
                for (let i = 0; i <= secondaryRange; i = i > 0 ? -i : 1 - i) {
                    mutableBlockPos.setWithOffset(blockPos, i, k, j * dz)
                    let curBlock = mob.level.getBlock(mutableBlockPos.x, mutableBlockPos.y, mutableBlockPos.z)
                    if (mob.isWithinRestriction(mutableBlockPos) && isValidTarget(curBlock)) {
                        resBlockList.push(curBlock)
                    }
                }
            }
        }
    }
    return resBlockList
}




/**
 * 在某个范围内寻找最近符合条件的方块
 * @param {Internal.PathfinderMob} mob 
 * @param {number} searchRange 
 * @param {number} verticalSearchRange 
 * @param {number} verticalOffset 
 * @param {isValidTarget} isValidTarget
 * @returns {Internal.BlockContainerJS}
 */
function FindNearestBlock(mob, searchRange, verticalSearchRange, verticalOffset, isValidTarget) {
    let blockPos = mob.blockPosition().offset(0, verticalOffset, 0);
    let mutableBlockPos = BlockPos.ZERO.mutable()

    // Y遍历
    for (let k = 0; k <= verticalSearchRange; k = k > 0 ? -k : 1 - k) {
        // X-Z遍历
        for (let l = 0; l <= searchRange; ++l) {
            for (let i = 0; i <= l; i = i > 0 ? -i : 1 - i) {
                for (let j = i < l && i > -l ? l : 0; j <= l; j = j > 0 ? -j : 1 - j) {
                    mutableBlockPos.setWithOffset(blockPos, i, k, j)
                    let curBlock = mob.level.getBlock(mutableBlockPos.x, mutableBlockPos.y, mutableBlockPos.z)
                    if (mob.isWithinRestriction(mutableBlockPos) && isValidTarget(curBlock)) {
                        return curBlock
                    }
                }
            }
        }
    }
    return null
}


/**
 * 在前进范围内寻找最近符合条件的方块
 * @param {Internal.PathfinderMob} mob 
 * @param {number} searchRange 
 * @param {number} verticalSearchRange 
 * @param {number} verticalOffset 
 * @param {isValidTarget} isValidTarget
 * @returns {Internal.BlockContainerJS}
 */
function FindDirectionNearestBlock(mob, searchRange, verticalSearchRange, verticalOffset, isValidTarget) {
    let blockPos = mob.blockPosition().offset(0, verticalOffset, 0);
    let mutableBlockPos = BlockPos.ZERO.mutable()

    // 粗略朝向方向
    let facing = mob.getHorizontalFacing()
    let dz = facing.getZ()
    let dx = facing.getX()

    // 遍历范围内的每个方块
    for (let k = 0; k <= verticalSearchRange; k = k > 0 ? -k : 1 - k) {
        // X-Z遍历
        if (dz == 0 && dx != 0) {
            // 如果Z方向为无关方向，那么X方向就是一个关键方向
            // 关键方向是优先级更高的方向
            for (let i = 0; i <= searchRange; i++) {
                for (let j = 0; j <= searchRange; j = j > 0 ? -j : 1 - j) {
                    mutableBlockPos.setWithOffset(blockPos, i * dx, k, j)
                    let curBlock = mob.level.getBlock(mutableBlockPos.x, mutableBlockPos.y, mutableBlockPos.z)
                    if (mob.isWithinRestriction(mutableBlockPos) && isValidTarget(curBlock)) {
                        return curBlock
                    }
                }
            }
        } else if (dz != 0 && dx == 0) {
            // 如果X方向为无关方向，那么Z方向就是一个关键方向
            for (let j = 0; j <= searchRange; j++) {
                for (let i = 0; i <= searchRange; i = i > 0 ? -i : 1 - i) {
                    mutableBlockPos.setWithOffset(blockPos, i, k, j * dz)
                    let curBlock = mob.level.getBlock(mutableBlockPos.x, mutableBlockPos.y, mutableBlockPos.z)
                    if (mob.isWithinRestriction(mutableBlockPos) && isValidTarget(curBlock)) {
                        return curBlock
                    }
                }
            }
        }
    }
    return null
}

/** @param {Internal.PathfinderMob} mob */
function GetEntityPosition(mob) {
    return ConvertVec3d2BlockPos(mob.getPosition(1.0))
}

/**
 * @param {Internal.PathfinderMob} mob
 * @param {BlockPos | Vec3d} pos
 * @param {number} speed
 */
function NavigateWithDegrade(mob, pos, speed) {
    if (!pos) return false
    let navigation = mob.getNavigation()
    if (navigation.isInProgress() && mob.isInFluidType() && Math.random() < 0.8) {
        mob.jumpControl.jump()
    }
    if (!navigation.isInProgress() || !navigation.targetPos || !navigation.targetPos.equals(pos)) {
        let point = MAAPos.xyz(pos)
        navigation.moveTo(point.x, point.y, point.z, speed)
    }
    return true
}

var NavigateWithDegradeVec3d = NavigateWithDegrade

/**
 * @param {Internal.Level} level
 * @param {BlockPos | Vec3d} pos
 * @param {number} radius
 * @param {(level: Internal.Level, entity: Internal.LivingEntity) => boolean} [entityTester]
 * @returns {Internal.LivingEntity[]}
 */
function GetLivingWithinRadius(level, pos, radius, entityTester) {
    /** @type {Internal.LivingEntity[]} */
    let result = []
    EntityQuery.living(level, pos, radius).forEach(entity => {
        if (!entityTester || entityTester(level, entity)) result.push(entity)
    })
    return result
}

var GetLivingWithinRadiusVec3d = GetLivingWithinRadius

/**
 * @param {Internal.Level} level
 * @param {BlockPos | Vec3d} pos
 * @param {number} radius
 * @param {(level: Internal.Level, entity: Internal.Entity) => boolean} [entityTester]
 * @returns {Internal.Entity[]}
 */
function GetEntityWithinRadius(level, pos, radius, entityTester) {
    /** @type {Internal.Entity[]} */
    let result = []
    EntityQuery.entities(level, pos, radius).forEach(entity => {
        if (!entityTester || entityTester(level, entity)) result.push(entity)
    })
    return result
}

var GetEntityWithinRadiusVec3d = GetEntityWithinRadius

/**
 * @param {Internal.Level} level
 * @param {Internal.LivingEntity} player
 * @param {number} radius
 * @returns {Internal.LivingEntity[]}
 */
function GetTamedEntityWithinRadius(level, player, radius) {
    /** @type {Internal.LivingEntity[]} */
    let result = []
    EntityQuery.tamed(level, player, radius).forEach(entity => result.push(entity))
    return result
}


/**
 * 生成一个物品实体
 * @param {Internal.Level} level 
 * @param {BlockPos | Vec3d} pos
 * @param {Internal.ItemStack} itemStack 
 * @param {Vec3d} movement
 */
function SpawnItemEntityWithMovement(level, pos, itemStack, movement) {
    const point = MAAPos.xyz(pos)
    let itemEntity = new $ItemEntity(level, point.x, point.y, point.z, itemStack)
    itemEntity.addDeltaMovement(movement)
    itemEntity.setDefaultPickUpDelay()
    level.addFreshEntity(itemEntity)
}

/**
 * @param {Internal.Level} level
 * @param {BlockPos | Vec3d} pos
 * @param {number} radius
 * @param {(level: Internal.Level, entity: Internal.ItemEntity) => boolean} [entityTester]
 */
function GetItemEntityWithinRadius(level, pos, radius, entityTester) {
    let items = EntityQuery.items(level, pos, radius)
    if (entityTester) items.removeIf(entity => !entityTester(level, entity))
    return items
}

/**
 * @param {Internal.Level} level
 * @param {BlockPos | Vec3d} pos
 * @param {number} radius
 * @param {(level: Internal.Level, entity: Internal.Entity) => boolean} [entityTester]
 */
function GetNearestEntity(level, pos, radius, entityTester) {
    if (!entityTester) return EntityQuery.nearest(level, pos, radius)
    return EntityQuery.nearestMatching(level, pos, radius, entity => !!entityTester(level, entity))
}

var GetNearestEntityVec3d = GetNearestEntity

/**
 * @param {Internal.Level} level
 * @param {BlockPos | Vec3d} pos
 * @param {number} radius
 */
function GetNearestPlayer(level, pos, radius) {
    return EntityQuery.nearestPlayer(level, pos, radius)
}

/**
 * 
 * @param {Internal.GoalSelector} goalSelector 
 * @param {String} goalName 
 */
function RemoveCustomGoalByName(goalSelector, goalName) {
    goalSelector.getAvailableGoals().forEach(wrappedGoal => {
        let pGoal = wrappedGoal.goal
        if (!(pGoal instanceof $CustomGoal)) return
        if (pGoal.name != goalName) return
        goalSelector.removeGoal(pGoal)
    })
}

/**
 * 校验椅子是否被坐
 * @param {Internal.BlockContainerJS} chairBlock 
 * @param {Internal.Level} level 
 * @returns {boolean}
 */
function IsAnyOnChair(chairBlock) {
    const chairPos = chairBlock.pos
    let seats = chairBlock.level.getEntitiesOfClass($Seat, new AABB.of(chairPos.getX(), chairPos.getY(), chairPos.getZ(), chairPos.getX() + 1.0, chairPos.getY() + 1.0, chairPos.getZ() + 1.0))
    return !seats.isEmpty()
}

/**
 * 
 * @param {Internal.Level} level 
 * @param {Internal.PathfinderMob} mob 
 * @param {BlockPos} pos 
 * @param {number} seatHeight
 * @param {Internal.Direction} direction
 * @param {boolean} lock
 * @returns {boolean}
 */
function SitOnChair(mob, pos, seatHeight, direction, lock) {
    let level = mob.level
    if (level.getEntitiesOfClass($Seat, new AABB.of(pos.getX(), pos.getY(), pos.getZ(), pos.getX() + 1.0, pos.getY() + 1.0, pos.getZ() + 1.0)).isEmpty()) {
        // let seatYaw = direction.getYaw()
        let seat = new $Seat(level)
        seat.setPos(Vec3d.atBottomCenterOf(pos).add(0, seatHeight, 0))
        // seat.setRotation(seatYaw, 0)
        // $Seat.LOCK_YAW.setValue(seat, lock)
        level.addFreshEntity(seat)
        return mob.startRiding(seat)
    }
    return false
}

/**
 * @param {Internal.LivingEntity} entity
 * @param {Internal.Level} level
 */
function SpitTowardFacing(entity, level) {
    let entityFacing = Vec3dNormalize(entity.getForward())
    let llamaSpitEntity = new $LlamaSpit($EntityType.LLAMA_SPIT, level)
    llamaSpitEntity.setOwner(entity)
    llamaSpitEntity.setPos(entity.getX() - (entity.getBbWidth() + 1.0) * 0.5 * JavaMath.sin(entity.yBodyRot * JavaMath.PI / 180), entity.getEyeY() - 0.1, entity.getZ() + (entity.getBbWidth() + 1.0) * 0.5 * JavaMath.cos(entity.yBodyRot * (JavaMath.PI / 180)))
    llamaSpitEntity.setMotion(entityFacing.x() * 2, entityFacing.y() * 2, entityFacing.z() * 2)
    level.addFreshEntity(llamaSpitEntity)
}

/**
 * @param {Internal.LivingEntity} entity
 * @param {Internal.Level} level
 */
function SummonFireballTowardFacing(entity, level) {
    let entityFacing = Vec3dNormalize(entity.getForward())
    let fireballEntity = new $LargeFireball(level, entity, entityFacing.x(), entityFacing.y(), entityFacing.z(), 1)
    fireballEntity.setPosition(fireballEntity.getX(), entity.getY(0.5) + 0.3, fireballEntity.getZ())
    level.addFreshEntity(fireballEntity)
}

/**
 * @param {Internal.LivingEntity} entity
 * @param {Internal.Level} level
 */
function SummonMudTowardFacing(entity, level) {
    let entityFacing = Vec3dNormalize(entity.getForward())
    let projectile = new $MudBallProjectile(level, entity)
    projectile.setOwner(entity)
    projectile.setPos(entity.getX() - (entity.getBbWidth() + 1.0) * 0.5 * JavaMath.sin(entity.yBodyRot * JavaMath.PI / 180), entity.getEyeY() - 0.1, entity.getZ() + (entity.getBbWidth() + 1.0) * 0.5 * JavaMath.cos(entity.yBodyRot * (JavaMath.PI / 180)))
    projectile.setMotion(entityFacing.x() * 2, entityFacing.y() * 2, entityFacing.z() * 2)
    level.addFreshEntity(projectile)
}


/**
 * @param {Internal.LivingEntity} entity
 * @param {Internal.Level} level
 */
function SummonSnowballTowardFacing(entity, level) {
    let entityFacing = Vec3dNormalize(entity.getForward())
    let snowBallEntity = new $Snowball(level, entity)
    snowBallEntity.setOwner(entity)
    snowBallEntity.setPos(entity.getX() - (entity.getBbWidth() + 1.0) * 0.5 * JavaMath.sin(entity.yBodyRot * JavaMath.PI / 180), entity.getEyeY() - 0.1, entity.getZ() + (entity.getBbWidth() + 1.0) * 0.5 * JavaMath.cos(entity.yBodyRot * (JavaMath.PI / 180)))
    snowBallEntity.setMotion(entityFacing.x() * 2, entityFacing.y() * 2, entityFacing.z() * 2)
    level.addFreshEntity(snowBallEntity)
}

/**
 * 判断生物是否能看到指定方块位置
 * @param {Internal.PathfinderMob} mob 生物
 * @param {Internal.BlockPos} targetPos 目标方块位置
 * @returns {boolean} 是否可见
 */
function CanMobSeeBlock(mob, targetPos) {
    const level = mob.level
    let eyePos = mob.getEyePosition()
    let targetVec = Vec3d.atCenterOf(targetPos)
    let clipContext = new $ClipContext(eyePos, targetVec, 'collider', 'none', mob)
    let hitResult = level.clip(clipContext)
    return hitResult instanceof $BlockHitResult && hitResult.getBlockPos().equals(targetPos)
}

/**
 * 
 * @param {Internal.Level} level 
 * @param {Internal.Entity} entity 
 * @returns 
 */
function IsSunBurn(level, entity) {
    return level.isDay() && entity.getLightLevelDependentMagicValue() && !entity.isInWaterOrBubble() && !entity.isInPowderSnow && !entity.wasInPowderSnow && level.canSeeSky(entity.blockPosition())
}


/**
 * 对实体周围的光环效果进行管理
 * @param {Internal.LivingEntity} entity 光环源实体
 * @param {number} radius 检测半径
 * @param {(mob: Internal.LivingEntity) => boolean} filterFn 筛选目标实体的谓词
 * @param {(mob: Internal.LivingEntity) => void} onEnter 新进入光环范围时回调
 * @param {(mob: Internal.LivingEntity) => void} [onLeave] 离开光环范围时回调
 * @param {string} [dataKey='auraMobs'] 持久化数据键名
 */
function ApplyAuraEffect(entity, radius, filterFn, onEnter, onLeave, dataKey = 'auraMobs') {
    const targets = GetLivingWithinRadius(entity.level, entity, radius, (_, mob) => filterFn(mob))
    UpdateAuraTargets(entity, targets, onEnter, onLeave, dataKey)
}

function UpdateAuraTargets(entity, targets, onEnter, onLeave, dataKey) {
    const data = entity.persistentData
    const previous = new Set()
    const stored = data.getList(dataKey, TAG_STRING)
    for (let i = 0; i < stored.size(); i++) previous.add(String(stored.getString(i)))
    const ids = []
    const entered = []
    targets.forEach(mob => {
        const id = String(mob.uuid)
        ids.push(id)
        if (!previous.delete(id) && onEnter) entered.push(mob)
    })
    if (ids.length) data.put(dataKey, ids)
    else data.remove(dataKey)
    if (onEnter) entered.forEach(mob => onEnter(mob))
    if (onLeave) previous.forEach(id => {
        const mob = entity.level.getEntity(UUID.fromString(id))
        if (mob) onLeave(mob)
    })
}

function RemoveAuraEffect(entity, onLeave, dataKey = 'auraMobs') {
    UpdateAuraTargets(entity, [], null, onLeave, dataKey)
}

/**
 * 获取实体的主实体（类似多部位生物）
 * @param {Internal.LivingEntity} entity 
 * @returns {Internal.LivingEntity}
 */
function GetOwnerEntity(entity) {
    if (entity instanceof $AbstractGeoEntityPart) {
        return entity.getParent() ? GetOwnerEntity(entity.getParent()) : entity
    }
    if (entity instanceof $OwnableEntity) {
        return entity.getOwner() ? GetOwnerEntity(entity.getOwner()) : entity
    }
    return entity
}