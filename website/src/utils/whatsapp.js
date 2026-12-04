export function buildWhatsAppOrderUrl(order, rawWhatsappNumber) {
  const fallbackNumber = import.meta.env.VITE_WHATSAPP_NUMBER || '919876543210'
  const cleanNumber = String(rawWhatsappNumber || fallbackNumber).replace(/[^\d]/g, '')

  const customer = order.customer || {}
  const addressParts = [
    customer.addressLine1 || customer.address,
    customer.addressLine2,
    customer.city,
    customer.state,
    customer.postalCode,
    customer.country,
  ].filter(Boolean)

  const itemLines = (order.items || []).map(
    (item, idx) =>
      `${idx + 1}. ${item.name} (${item.color || 'Signature'} · ${item.size || 'One Size'}) × ${item.quantity} — ₹${Number(item.lineTotal || item.price * item.quantity).toLocaleString('en-IN')}`
  )

  const lines = [
    `*VETRII BOUTIQUE — NEW ORDER*`,
    `Order Ref: *${order.orderNumber}*`,
    ``,
    `*Client Details:*`,
    `Name: ${customer.fullName || ''}`,
    `Gmail / Email: ${customer.email || ''}`,
    `Mobile: ${customer.mobile || ''}`,
    `Delivery Address: ${addressParts.join(', ')}`,
    ``,
    `*Selected Pieces:*`,
    ...itemLines,
    ``,
    `Subtotal: ₹${Number(order.pricing?.subtotal || 0).toLocaleString('en-IN')}`,
    ...(order.pricing?.discount > 0
      ? [`Privilege (${order.promoCode}): -₹${Number(order.pricing.discount).toLocaleString('en-IN')}`]
      : []),
    `Courier: ${order.pricing?.shipping === 0 ? 'Complimentary' : `₹${order.pricing?.shipping || 0}`}`,
    `*Order Total: ₹${Number(order.pricing?.total || 0).toLocaleString('en-IN')}*`,
    ...(order.giftNote ? [``, `Gift Note: "${order.giftNote}"`] : []),
    ``,
    `Please verify my order and share dispatch updates.`,
  ]

  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(lines.join('\n'))}`
}
