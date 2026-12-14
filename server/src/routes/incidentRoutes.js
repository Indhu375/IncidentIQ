
const express = require('express')
const router = express.Router()

const {
  createIncident,
  getIncidents,
  getIncidentById,
  updateIncident,
  deleteIncident,
  addTimelineEvent,
  addActionItem,
  updateActionItem,
  getDashboardStats
} = require('../controllers/incidentController')

// POST /api/incidents
router.post('/', createIncident)
router.post('/:id/timeline', addTimelineEvent)
router.post('/:id/action-items', addActionItem)
router.put('/:id/action-items/:actionItemId', updateActionItem)

router.get('/', getIncidents)
router.get('/dashboard/stats', getDashboardStats)
router.get('/:id', getIncidentById)
router.put('/:id', updateIncident)
router.delete('/:id', deleteIncident)


module.exports = router
