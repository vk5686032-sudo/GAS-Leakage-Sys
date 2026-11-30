export const getCorsOrigins = (): string[] => {
  const configuredOrigins = process.env.FRONTEND_ORIGIN || 'http://localhost:5173'

  return configuredOrigins
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean)
}