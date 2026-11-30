// Phone number masking for display
// Stores full number in DB, masks for UI display as +91**********

export const maskPhoneNumber = (phone: string): string => {
  if (!phone) return ''

  // If phone is already masked (has asterisks), return as-is or partially show
  if (phone.includes('*')) {
    // Count the digits and preserve the visible prefix
    const digits = phone.replace(/\D/g, '')
    if (digits.length <= 3) return phone
    const visible = digits.slice(0, 3)
    const masked = digits.slice(3).replace(/\d/g, '*')
    return visible + masked
  }

  // Full number - mask everything except first 3 digits
  const digits = phone.replace(/\D/g, '')
  if (digits.length <= 3) return phone
  const visible = digits.slice(0, 3)
  const masked = digits.slice(3).replace(/\d/g, '*')
  return visible + masked
}

// Validate E.164 phone number format
export const validatePhoneNumber = (phone: string): boolean => {
  const phoneRegex = /^\+[1-9]\d{1,14}$/
  return phoneRegex.test(phone)
}

// Format phone number for display (keep as-is, just ensure format)
export const formatPhoneNumber = (phone: string): string => {
  // Remove any formatting, keep E.164
  return phone.replace(/\s+/g, '')
}