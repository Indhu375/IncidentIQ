
const mongoose = require('mongoose')

// Schema for each timeline event
const timelineSchema = new mongoose.Schema({
  event: {
    type: String,
    required: true,
    trim: true
  },
  timestamp: {
    type: Date,
    default: Date.now
  },
  updatedBy: {
    type: String,
    default: 'System'
  }
})

// Schema for each follow-up action item
const actionItemSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  owner: {
    type: String,
    default: 'Unassigned'
  },
  priority: {
    type: String,
    enum: ['High', 'Medium', 'Low'],
    default: 'Medium'
  },
  dueDate: {
    type: Date
  },
  completed: {
    type: Boolean,
    default: false
  }
})

// Main Incident schema
const incidentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },

    description: {
      type: String,
      required: true
    },

    severity: {
      type: String,
      enum: ['P1', 'P2', 'P3', 'P4'],
      required: true
    },

    status: {
      type: String,
      enum: ['Open', 'Investigating', 'Resolved', 'Closed'],
      default: 'Open'
    },

    assignedTo: {
      type: String,
      default: 'Unassigned'
    },

    environment: {
      type: String,
      enum: ['Production', 'Staging', 'Development'],
      default: 'Production'
    },

    startedAt: {
      type: Date,
      default: Date.now
    },

    resolvedAt: {
      type: Date,
      default: null
    },

    timeline: [timelineSchema],

    rootCause: {
      type: String,
      default: ''
    },

    resolution: {
      type: String,
      default: ''
    },

    actionItems: [actionItemSchema]
  },
  {
    timestamps: true
  }
)

const Incident = mongoose.model('Incident', incidentSchema)

module.exports = Incident