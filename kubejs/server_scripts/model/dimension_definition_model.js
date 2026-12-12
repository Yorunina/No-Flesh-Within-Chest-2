// priority: 2000

const DimensionDefinitionModels = new Map()

/**
 * @typedef {Object} DimensionDefinitionSpec
 * @property {string} type
 * @property {Object<string, any>} generator
 */

/**
 * @typedef {Object} DimensionParameterSpec
 * @property {string} type
 * @property {boolean} [required]
 * @property {any} [default]
 * @property {any[]} [enum]
 * @property {string} [tag]
 * @property {number} [min]
 * @property {number} [max]
 * @property {Function} [apply]
 * @property {Function} [validate]
 */

/**
 * @typedef {Object} DimensionDefinitionModelInput
 * @property {string} id
 * @property {DimensionDefinitionSpec} dimension
 * @property {Object<string, any> | null} [options]
 * @property {Object<string, DimensionParameterSpec>} [parameters]
 * @property {Function | null} [validate]
 */

/**
 * @constructor
 * @param {DimensionDefinitionModelInput} input
 */
function DimensionDefinitionModel(input) {
    if (!input || typeof input !== 'object' || Array.isArray(input)) {
        throw new Error('DimensionDefinitionModel requires an object')
    }
    if (typeof input.id !== 'string' || input.id.length === 0) {
        throw new Error('DimensionDefinitionModel requires a non-empty string id')
    }
    if (!input.dimension || typeof input.dimension !== 'object' || Array.isArray(input.dimension)) {
        throw new Error('DimensionDefinitionModel requires a dimension object: ' + input.id)
    }
    if (typeof input.dimension.type !== 'string' || input.dimension.type.indexOf(':') === -1) {
        throw new Error('DimensionDefinitionModel dimension.type must be a namespaced id: ' + input.id)
    }
    if (!input.dimension.generator || typeof input.dimension.generator !== 'object' || Array.isArray(input.dimension.generator)) {
        throw new Error('DimensionDefinitionModel dimension.generator must be an object: ' + input.id)
    }
    if (input.options !== undefined && input.options !== null && (typeof input.options !== 'object' || Array.isArray(input.options))) {
        throw new Error('DimensionDefinitionModel options must be an object when provided: ' + input.id)
    }
    if (input.parameters !== undefined && (!input.parameters || typeof input.parameters !== 'object' || Array.isArray(input.parameters))) {
        throw new Error('DimensionDefinitionModel parameters must be an object when provided: ' + input.id)
    }
    if (input.validate !== undefined && typeof input.validate !== 'function') {
        throw new Error('DimensionDefinitionModel validate must be a function when provided: ' + input.id)
    }

    this.id = input.id
    this.dimension = input.dimension
    this.options = input.options || null
    this.parameters = input.parameters || {}
    this.validate = input.validate || null

    return this
}

DimensionDefinitionModel.prototype = {
    getId: function () {
        return this.id
    },
    getDimension: function () {
        return this.dimension
    },
    getOptions: function () {
        return this.options
    },
    getParameters: function () {
        return this.parameters
    },
    getValidator: function () {
        return this.validate
    }
}

/**
 * @param {DimensionDefinitionModel} model
 * @returns {DimensionDefinitionModel}
 */
function RegisterDimensionDefinitionModel(model) {
    if (!model || typeof model.getId !== 'function' || typeof model.getDimension !== 'function') {
        throw new Error('RegisterDimensionDefinitionModel requires a DimensionDefinitionModel')
    }
    DimensionDefinitionModels.set(model.getId(), model)
    return model
}

/**
 * @param {string} id
 * @returns {DimensionDefinitionModel | null}
 */
function GetDimensionDefinitionModel(id) {
    if (typeof id !== 'string' || !DimensionDefinitionModels.has(id)) {
        return null
    }
    return DimensionDefinitionModels.get(id)
}
