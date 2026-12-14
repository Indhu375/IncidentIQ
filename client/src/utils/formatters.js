/**
 * Format an ISO date string into a readable date and time.
 */
export const formatDateTime = (value) => {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'

  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(date)
}

/**
 * Format an ISO date string into a concise date only.
 */
export const formatDate = (value) => {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'

  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  }).format(date)
}

/**
 * Convert an ISO date string into YYYY-MM-DD for HTML date inputs.
 */
export const toDateInputValue = (value) => {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return date.toISOString().split('T')[0]
}

/**
 * Format average resolution time (backend returns hours as a floating point number).
 */
export const formatResolutionTime = (hours) => {
  if (hours === null || hours === undefined || Number.isNaN(Number(hours))) {
    return '0h'
  }
  const numericHours = Number(hours)
  if (numericHours <= 0) return '0h'
  if (numericHours < 1) {
    const minutes = Math.max(1, Math.round(numericHours * 60))
    return `${minutes}m`
  }
  if (numericHours < 24) {
    return `${numericHours.toFixed(1)}h`
  }
  const days = Math.floor(numericHours / 24)
  const remHours = Math.round(numericHours % 24)
  return remHours > 0 ? `${days}d ${remHours}h` : `${days}d`
}

/**
 * Extract a user-friendly error message from Axios/backend errors.
 */
export const getErrorMessage = (error, fallback = 'Something went wrong. Please try again.') => {
  if (error?.response?.data?.message) {
    return error.response.data.message
  }
  if (error?.code === 'ERR_NETWORK' || error?.message === 'Network Error') {
    return 'Unable to connect to the IncidentIQ server. Verify the backend is running on port 5000.'
  }
  if (error?.message) {
    return error.message
  }
  return fallback
}
