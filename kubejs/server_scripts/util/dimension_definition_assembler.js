// priority: 1900

const DimensionDefinitionAssembler = (function () {
    /** @param {any} object @param {string} key */
    function own(object, key) {
        return Object.prototype.hasOwnProperty.call(object, key)
    }

    /** @param {any} value */
    function clone(value) {
        return JSON.parse(JSON.stringify(value))
    }

    /** @param {any} modelOrId */
    function resolveModel(modelOrId) {
        if (typeof modelOrId === 'string') {
            var model = GetDimensionDefinitionModel(modelOrId)
            if (!model) throw new Error('Unknown dimension definition: ' + modelOrId)
            return model
        }
        return modelOrId
    }

    /** @param {Object<string, any>} definitions @param {Object<string, any>} input */
    function resolveValues(definitions, input) {
        var resolved = {}
        Object.keys(input).forEach(key => {
            if (!own(definitions, key)) throw new Error('Unknown parameter: ' + key)
        })
        Object.keys(definitions).forEach(key => {
            var definition = /** @type {any} */ (definitions[key])
            if (own(input, key)) resolved[key] = clone(input[key])
            else if (definition.default !== undefined) resolved[key] = clone(definition.default)
            else if (definition.required) throw new Error('Missing parameter: ' + key)
        })
        return resolved
    }

    return {
        /**
         * @param {any} modelOrId
         * @param {Object<string, any>} [values]
         * @param {Object} [context]
         * @returns {{dimension: Object, options: Object | null, dimensionJson: string, optionsJson: string | null}}
         */
        assemble: function (modelOrId, values, context) {
            var model = resolveModel(modelOrId)
            var input = /** @type {Object<string, any>} */ (values || {})
            var definitions = /** @type {Object<string, any>} */ (model.getParameters())
            var resolved = resolveValues(definitions, input)
            var draft = {
                dimension: clone(model.getDimension()),
                options: clone(model.getOptions() || {})
            }

            Object.keys(definitions).forEach(key => {
                var definition = definitions[key]
                if (own(resolved, key) && typeof definition.apply === 'function') {
                    definition.apply(draft, resolved[key], resolved)
                }
            })
            var validator = model.getValidator()
            if (typeof validator === 'function') validator(draft, resolved, context)

            var options = Object.keys(draft.options).length ? draft.options : null
            return {
                dimension: draft.dimension,
                options: options,
                dimensionJson: JSON.stringify(draft.dimension),
                optionsJson: options ? JSON.stringify(options) : null
            }
        },

        /**
         * @param {Internal.ItemStack} itemStack
         * @returns {string}
         */
        resolveBlockIdFromStack: function (itemStack) {
            if (!itemStack || itemStack.isEmpty()) throw new Error('Material ItemStack is empty')
            var item = itemStack.getItem()
            if (typeof $BlockItem === 'undefined' || !(item instanceof $BlockItem)) {
                throw new Error('Material ItemStack is not a BlockItem')
            }
            var key = $ForgeRegistries.BLOCKS.getKey(item.getBlock())
            if (!key) throw new Error('Unregistered block on BlockItem')
            return String(key.toString())
        },

        /**
         * @param {Internal.ServerLevel} level
         * @param {BlockPos} pos
         * @param {any} modelOrId
         * @param {Object<string, any>} [values]
         * @returns {ResourceLocation | null}
         */
        createPortal: function (level, pos, modelOrId, values) {
            var payload = this.assemble(modelOrId, values, { server: level.getServer() })
            return InfinityPortalCreator.tryCreateCustomPortal(level, pos, payload.dimensionJson, payload.optionsJson)
        }
    }
})()