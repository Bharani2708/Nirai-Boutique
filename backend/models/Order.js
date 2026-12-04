const mongoose = require('mongoose');

const ORDER_STATUSES = [
  'Pending Verification',
  'Verified',
  'Packed',
  'Dispatched',
  'Cancelled',
];

const OrderItemSchema = new mongoose.Schema(
  {
    productId: { type: String, required: true },
    name: { type: String, required: true },
    price: { type: Number, required: true },
    quantity: { type: Number, required: true, min: 1 },
    size: { type: String, default: 'One Size' },
    color: { type: String, default: 'Signature' },
    // Snapshot of product image (Base64 string) at order time
    image: { type: String, default: '' },
    lineTotal: { type: Number, required: true },
  },
  { _id: false }
);

const StatusHistorySchema = new mongoose.Schema(
  {
    status: { type: String, required: true },
    note: { type: String, default: '' },
    updatedBy: { type: String, default: 'system' },
    updatedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const OrderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, required: true, unique: true, index: true },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: ORDER_STATUSES,
      default: 'Pending Verification',
      index: true,
    },
    statusHistory: { type: [StatusHistorySchema], default: [] },
    customer: {
      fullName: { type: String, required: true, trim: true },
      email: { type: String, required: true, trim: true },
      mobile: { type: String, required: true, trim: true },
      addressLine1: { type: String, required: true, trim: true },
      addressLine2: { type: String, default: '', trim: true },
      city: { type: String, required: true, trim: true },
      state: { type: String, default: '', trim: true },
      postalCode: { type: String, default: '', trim: true },
      country: { type: String, default: 'India', trim: true },
    },
    items: { type: [OrderItemSchema], required: true },
    pricing: {
      subtotal: { type: Number, required: true },
      discount: { type: Number, default: 0 },
      shipping: { type: Number, default: 0 },
      total: { type: Number, required: true },
    },
    giftNote: { type: String, default: '' },
    promoCode: { type: String, default: null },
    whatsappShared: { type: Boolean, default: false },
    whatsappSharedAt: { type: Date, default: null },
    parcelDetails: {
      serviceName: { type: String, default: '', trim: true },
      trackingNumber: { type: String, default: '', trim: true },
      notes: { type: String, default: '', trim: true },
      dispatchedAt: { type: Date, default: null },
    },
    // Transport bill uploaded by admin, stored as Base64 string in MongoDB
    transportBill: {
      fileName: { type: String, default: '' },
      mimeType: { type: String, default: '' },
      base64Data: { type: String, default: '' },
      uploadedAt: { type: Date, default: null },
    },
  },
  { timestamps: true }
);

OrderSchema.statics.ORDER_STATUSES = ORDER_STATUSES;

module.exports = mongoose.model('Order', OrderSchema);
