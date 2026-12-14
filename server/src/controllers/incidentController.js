
const Incident = require('../models/Incident')

// @desc    Create a new incident
// @route   POST /api/incidents
const createIncident = async (req, res) => {
  try {
    const incident = await Incident.create(req.body)

    res.status(201).json({
      success: true,
      message: 'Incident created successfully',
      data: incident
    })
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    })
  }
}

// @desc    Get all incidents
// @route   GET /api/incidents
// @desc    Get all incidents with search and filters
// @route   GET /api/incidents
const getIncidents = async (req, res) => {
  try {
    const { search, severity, status } = req.query

    const filter = {}

    // Filter by severity
    if (severity) {
      filter.severity = severity
    }

    // Filter by status
    if (status) {
      filter.status = status
    }

    // Search by title or description
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ]
    }

    const incidents = await Incident.find(filter)
      .sort({ createdAt: -1 })

    res.status(200).json({
      success: true,
      count: incidents.length,
      data: incidents
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    })
  }
}


// @desc    Get a single incident by ID
// @route   GET /api/incidents/:id
const getIncidentById = async (req, res) => {
  try {
    const incident = await Incident.findById(req.params.id)

    if (!incident) {
      return res.status(404).json({
        success: false,
        message: 'Incident not found'
      })
    }

    res.status(200).json({
      success: true,
      data: incident
    })
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'Invalid incident ID'
    })
  }
}


 // @desc    Update an incident
 // @route   PUT /api/incidents/:id
const updateIncident = async (req, res) => {
  try {
    const incident = await Incident.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    )

    if (!incident) {
      return res.status(404).json({
        success: false,
        message: 'Incident not found'
      })
    }

    res.status(200).json({
      success: true,
      message: 'Incident updated successfully',
      data: incident
    })
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    })
  }
}


 // @desc    Delete an incident
 // @route   DELETE /api/incidents/:id
const deleteIncident = async (req, res) => {
  try {
    const incident = await Incident.findByIdAndDelete(req.params.id)

    if (!incident) {
      return res.status(404).json({
        success: false,
        message: 'Incident not found'
      })
    }

    res.status(200).json({
      success: true,
      message: 'Incident deleted successfully'
    })
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'Invalid incident ID'
    })
  }
}



// @desc    Add an event to an incident timeline
// @route   POST /api/incidents/:id/timeline
const addTimelineEvent = async (req, res) => {
  try {
    const { event, updatedBy } = req.body

    if (!event || !event.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Timeline event is required'
      })
    }

    const incident = await Incident.findByIdAndUpdate(
      req.params.id,
      {
        $push: {
          timeline: {
            event,
            updatedBy: updatedBy || 'System',
            timestamp: new Date()
          }
        }
      },
      {
        new: true,
        runValidators: true
      }
    )

    if (!incident) {
      return res.status(404).json({
        success: false,
        message: 'Incident not found'
      })
    }

    res.status(200).json({
      success: true,
      message: 'Timeline event added successfully',
      data: incident.timeline
    })
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    })
  }
}

// @desc    Add an action item to an incident
// @route   POST /api/incidents/:id/action-items
const addActionItem = async (req, res) => {
  try {
    const { title, owner, priority, dueDate } = req.body

    if (!title || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Action item title is required'
      })
    }

    const incident = await Incident.findByIdAndUpdate(
      req.params.id,
      {
        $push: {
          actionItems: {
            title,
            owner: owner || 'Unassigned',
            priority: priority || 'Medium',
            dueDate,
            completed: false
          }
        }
      },
      {
        new: true,
        runValidators: true
      }
    )

    if (!incident) {
      return res.status(404).json({
        success: false,
        message: 'Incident not found'
      })
    }

    res.status(201).json({
      success: true,
      message: 'Action item added successfully',
      data: incident.actionItems
    })
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    })
  }
}

// @desc    Update an action item
// @route   PUT /api/incidents/:id/action-items/:actionItemId

const updateActionItem = async (req, res) => {
  try {
    const { id, actionItemId } = req.params

    const incident = await Incident.findById(id)

    if (!incident) {
      return res.status(404).json({
        success: false,
        message: 'Incident not found'
      })
    }

    const actionItem = incident.actionItems.id(actionItemId)

    if (!actionItem) {
      return res.status(404).json({
        success: false,
        message: 'Action item not found'
      })
    }

    // Allow only specific fields to be updated
    const allowedFields = ['title', 'owner', 'priority', 'dueDate', 'completed']

    const updates = Object.keys(req.body)

    const invalidFields = updates.filter(
      field => !allowedFields.includes(field)
    )

    
    if (invalidFields.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Invalid fields: ${invalidFields.join(', ')}`
      })
    }

    if (updates.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No fields provided for update'
      })
    }

    // Apply only permitted updates
    updates.forEach(field => {
      actionItem[field] = req.body[field]
    })

    await incident.save()

    return res.status(200).json({
      success: true,
      message: 'Action item updated successfully',
      data: actionItem
    })

  } catch (error) {
    console.error('Update action item error:', error)

    return res.status(500).json({
    success: false,
    message: error.message
})
  }
}


// @desc    Get dashboard statistics
// @route   GET /api/incidents/dashboard/stats
const getDashboardStats = async (req, res) => {
  try {
    const [
      totalIncidents,
      openIncidents,
      investigatingIncidents,
      resolvedIncidents,
      closedIncidents,
      severityStats,
      resolutionStats
    ] = await Promise.all([
      Incident.countDocuments(),

      Incident.countDocuments({ status: 'Open' }),

      Incident.countDocuments({ status: 'Investigating' }),

      Incident.countDocuments({ status: 'Resolved' }),

      Incident.countDocuments({ status: 'Closed' }),

      Incident.aggregate([
        {
          $group: {
            _id: '$severity',
            count: { $sum: 1 }
          }
        }
      ]),

      Incident.aggregate([
        {
          $match: {
            resolvedAt: { $ne: null }
          }
        },
        {
          $project: {
            resolutionTime: {
              $divide: [
                { $subtract: ['$resolvedAt', '$startedAt'] },
                3600000
              ]
            }
          }
        },
        {
          $group: {
            _id: null,
            averageResolutionTime: {
              $avg: '$resolutionTime'
            }
          }
        }
      ])
    ])

    res.status(200).json({
      success: true,
      data: {
        totalIncidents,
        openIncidents,
        investigatingIncidents,
        resolvedIncidents,
        closedIncidents,
        severityStats,
        averageResolutionTime:
          resolutionStats[0]?.averageResolutionTime || 0
      }
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    })
  }
}


module.exports = {
  createIncident,
  getIncidents,
  getIncidentById,
  updateIncident,
  deleteIncident,
  addTimelineEvent,
  addActionItem,
  updateActionItem,
  getDashboardStats
}