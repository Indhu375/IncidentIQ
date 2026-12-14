import apiClient from './axios'

/**
 * Fetch dashboard summary metrics and severity statistics.
 * GET /api/incidents/dashboard/stats
 */
export const getDashboardStats = async () => {
  const response = await apiClient.get('/dashboard/stats')
  return response.data
}

/**
 * Fetch all incidents with optional search, severity, and status filters.
 * GET /api/incidents
 */
export const getIncidents = async ({ search = '', severity = '', status = '' } = {}) => {
  const params = {}

  if (search.trim()) params.search = search.trim()
  if (severity) params.severity = severity
  if (status) params.status = status

  const response = await apiClient.get('/', { params })
  return response.data
}

/**
 * Fetch a single incident by ID.
 * GET /api/incidents/:id
 */
export const getIncidentById = async (id) => {
  const response = await apiClient.get(`/${id}`)
  return response.data
}

/**
 * Create a new incident.
 * POST /api/incidents
 */
export const createIncident = async (payload) => {
  const response = await apiClient.post('/', payload)
  return response.data
}

/**
 * Update an existing incident by ID.
 * PUT /api/incidents/:id
 */
export const updateIncident = async (id, payload) => {
  const response = await apiClient.put(`/${id}`, payload)
  return response.data
}

/**
 * Delete an incident by ID.
 * DELETE /api/incidents/:id
 */
export const deleteIncident = async (id) => {
  const response = await apiClient.delete(`/${id}`)
  return response.data
}

/**
 * Append a chronological event to an incident's timeline.
 * POST /api/incidents/:id/timeline
 */
export const addTimelineEvent = async (id, payload) => {
  const response = await apiClient.post(`/${id}/timeline`, payload)
  return response.data
}

/**
 * Add a follow-up action item to an incident.
 * POST /api/incidents/:id/action-items
 */
export const addActionItem = async (id, payload) => {
  const response = await apiClient.post(`/${id}/action-items`, payload)
  return response.data
}

/**
 * Update an existing action item on an incident.
 * PUT /api/incidents/:id/action-items/:actionItemId
 */
export const updateActionItem = async (id, actionItemId, payload) => {
  const response = await apiClient.put(
    `/${id}/action-items/${actionItemId}`,
    payload
  )
  return response.data
}
