const Joi = require("joi");

const createCampaignSchema = Joi.object({
  name: Joi.string().min(3).max(255).required().messages({
    "string.min": "El nombre debe tener mínimo 3 caracteres",
    "string.max": "El nombre debe tener máximo 255 caracteres",
    "any.required": "El nombre es requerido",
  }),
  rate_limit_per_minute: Joi.number().integer().min(1).required().messages({
    "number.base": "El rate limit debe ser un número",
    "number.integer": "El rate limit debe ser un número entero",
    "number.min": "El rate limit debe ser mayor a 0",
    "any.required": "El rate limit es requerido",
  }),
});

const addContactsSchema = Joi.object({
  contacts: Joi.array()
    .items(
      Joi.object({
        name: Joi.string().min(2).max(255).required().messages({
          "any.required": "El nombre del contacto es requerido",
        }),
        phone: Joi.string().min(7).max(20).required().messages({
          "any.required": "El teléfono del contacto es requerido",
        }),
      }),
    )
    .min(1)
    .required()
    .messages({
      "array.min": "Debe enviar al menos un contacto",
      "any.required": "El listado de contactos es requerido",
    }),
});

module.exports = { createCampaignSchema, addContactsSchema };
