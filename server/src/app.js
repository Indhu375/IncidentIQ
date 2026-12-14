
const express = require('express')
const cors = require('cors')

const incidentRoutes = require('./routes/incidentRoutes')

const app = express()

app.use(cors())
app.use(express.json())

app.use('/api/incidents', incidentRoutes)

app.get('/', (req, res) => {
  res.json({
    message: 'IncidentIQ API is running successfully!'
  })
})

module.exports = app
