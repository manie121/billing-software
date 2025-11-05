const Joi = require('joi');

// User validation schemas
const userRegistrationSchema = Joi.object({
  username: Joi.string().alphanum().min(3).max(30).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  fullName: Joi.string().min(2).max(50).required(),
  role: Joi.string().valid('admin', 'user').default('user'),
  phone: Joi.string().pattern(/^\d{10}$/).required()
});

const userLoginSchema = Joi.object({
  username: Joi.string().required(),
  password: Joi.string().required()
});

const userUpdateSchema = Joi.object({
  fullName: Joi.string().min(2).max(50),
  phone: Joi.string().pattern(/^\d{10}$/),
  address: Joi.object({
    street: Joi.string().allow(''),
    city: Joi.string().allow(''),
    state: Joi.string().allow(''),
    zipCode: Joi.string().allow(''),
    country: Joi.string().allow('')
  }),
  profileImage: Joi.string().uri().allow('')
});

// Customer validation schemas
const customerSchema = Joi.object({
  name: Joi.string().min(2).max(100).required(),
  email: Joi.string().email().allow(''),
  phone: Joi.string().pattern(/^\d{10}$/).required(),
  address: Joi.object({
    street: Joi.string().allow(''),
    city: Joi.string().allow(''),
    state: Joi.string().allow(''),
    zipCode: Joi.string().allow(''),
    country: Joi.string().allow('')
  }),
  gstin: Joi.string().pattern(/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/).allow(''),
  panNumber: Joi.string().pattern(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/).allow(''),
  companyName: Joi.string().max(100).allow(''),
  creditLimit: Joi.number().min(0).default(0),
  notes: Joi.string().allow('')
});

// Item validation schemas
const itemSchema = Joi.object({
  name: Joi.string().min(2).max(100).required(),
  description: Joi.string().allow(''),
  category: Joi.string().required(),
  sku: Joi.string().alphanum().min(3).max(20).required(),
  price: Joi.number().min(0).required(),
  costPrice: Joi.number().min(0),
  unit: Joi.string().valid('piece', 'kg', 'liter', 'meter', 'box', 'dozen', 'packet', 'gram').required(),
  stock: Joi.object({
    current: Joi.number().min(0).default(0),
    minimum: Joi.number().min(0).default(5),
    maximum: Joi.number().min(0).default(1000)
  }),
  tax: Joi.object({
    gst: Joi.number().min(0).max(100).default(18),
    cess: Joi.number().min(0).default(0)
  }),
  supplier: Joi.object({
    name: Joi.string().allow(''),
    contact: Joi.string().allow(''),
    email: Joi.string().email().allow('')
  }),
  dimensions: Joi.object({
    length: Joi.number().min(0),
    width: Joi.number().min(0),
    height: Joi.number().min(0),
    weight: Joi.number().min(0)
  }),
  tags: Joi.array().items(Joi.string())
});

// Invoice validation schemas
const invoiceItemSchema = Joi.object({
  item: Joi.string().hex().length(24).required(),
  quantity: Joi.number().min(0.01).required(),
  rate: Joi.number().min(0).required(),
  discount: Joi.number().min(0).default(0)
});

const invoiceSchema = Joi.object({
  customer: Joi.string().hex().length(24).required(),
  customerDetails: Joi.object({
    name: Joi.string().required(),
    email: Joi.string().email().allow(''),
    phone: Joi.string().required(),
    address: Joi.object({
      street: Joi.string().allow(''),
      city: Joi.string().allow(''),
      state: Joi.string().allow(''),
      zipCode: Joi.string().allow(''),
      country: Joi.string().allow('')
    }),
    gstin: Joi.string().allow('')
  }),
  items: Joi.array().items(invoiceItemSchema).min(1).required(),
  serviceCharge: Joi.number().min(0).default(0),
  notes: Joi.string().allow(''),
  terms: Joi.string().allow(''),
  dueDate: Joi.date(),
  paymentMethod: Joi.string().valid('cash', 'card', 'upi', 'netbanking', 'cheque', 'credit').default('cash'),
  discountPercentage: Joi.number().min(0).max(100).default(0),
  shippingAddress: Joi.object({
    street: Joi.string().allow(''),
    city: Joi.string().allow(''),
    state: Joi.string().allow(''),
    zipCode: Joi.string().allow(''),
    country: Joi.string().allow('')
  }),
  billingAddress: Joi.object({
    street: Joi.string().allow(''),
    city: Joi.string().allow(''),
    state: Joi.string().allow(''),
    zipCode: Joi.string().allow(''),
    country: Joi.string().allow('')
  })
});

// Validation middleware
const validate = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        details: error.details.map(detail => detail.message)
      });
    }
    next();
  };
};

module.exports = {
  userRegistrationSchema,
  userLoginSchema,
  userUpdateSchema,
  customerSchema,
  itemSchema,
  invoiceSchema,
  validate
};
