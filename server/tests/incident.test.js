
require('dotenv').config()

const request = require('supertest')
const mongoose = require('mongoose')
const app = require('../src/app')

jest.setTimeout(20000)

// Connect to a separate test database
beforeAll(async () => {
  await mongoose.connect(process.env.MONGO_URI, {
    dbName: 'incidentiq_test'
  })
})

// Clean up test database after execution
afterAll(async () => {
  if (mongoose.connection.readyState === 1) {
    await mongoose.connection.dropDatabase()
  }

  await mongoose.disconnect()
})

describe('IncidentIQ API', () => {

  // 1. API health check
  test('GET / should return API running message', async () => {
    const response = await request(app).get('/')

    expect(response.statusCode).toBe(200)
    expect(response.body.message).toBe(
      'IncidentIQ API is running successfully!'
    )
  })

  // 2. Create incident
  test('POST /api/incidents should create an incident', async () => {
    const incidentData = {
      title: 'Test Server Failure',
      description: 'Testing incident creation using Jest.',
      severity: 'P2',
      status: 'Open'
    }

    const response = await request(app)
      .post('/api/incidents')
      .send(incidentData)

    expect(response.statusCode).toBe(201)
    expect(response.body.success).toBe(true)
    expect(response.body.data.title).toBe('Test Server Failure')
    expect(response.body.data.severity).toBe('P2')
  })

  // 3. Get all incidents
  test('GET /api/incidents should return incidents', async () => {
    const response = await request(app)
      .get('/api/incidents')

    expect(response.statusCode).toBe(200)
    expect(response.body.success).toBe(true)
    expect(Array.isArray(response.body.data)).toBe(true)
  })

  // 4. Update incident
  test('PUT /api/incidents/:id should update an incident', async () => {
    const incident = await request(app)
      .post('/api/incidents')
      .send({
        title: 'Update Test Incident',
        description: 'Testing incident update.',
        severity: 'P2'
      })

    const incidentId = incident.body.data._id

    const response = await request(app)
      .put(`/api/incidents/${incidentId}`)
      .send({
        status: 'Investigating',
        severity: 'P1'
      })

    expect(response.statusCode).toBe(200)
    expect(response.body.success).toBe(true)
    expect(response.body.data.status).toBe('Investigating')
    expect(response.body.data.severity).toBe('P1')
  })

  // 5. Delete incident
  test('DELETE /api/incidents/:id should delete an incident', async () => {
    const incident = await request(app)
      .post('/api/incidents')
      .send({
        title: 'Delete Test Incident',
        description: 'Testing incident deletion.',
        severity: 'P3'
      })

    const incidentId = incident.body.data._id

    const response = await request(app)
      .delete(`/api/incidents/${incidentId}`)

    expect(response.statusCode).toBe(200)
    expect(response.body.success).toBe(true)

    const deletedIncident = await request(app)
      .get(`/api/incidents/${incidentId}`)

    expect(deletedIncident.statusCode).toBe(404)
  })

  // 6. Invalid incident ID
  test('GET /api/incidents/:id should return 400 for invalid ID', async () => {
    const response = await request(app)
      .get('/api/incidents/invalid123')

    expect(response.statusCode).toBe(400)
    expect(response.body.success).toBe(false)
  })

  // 7. Add timeline event
  test('POST /api/incidents/:id/timeline should add a timeline event', async () => {
    const incident = await request(app)
      .post('/api/incidents')
      .send({
        title: 'Timeline Test Incident',
        description: 'Testing timeline functionality.',
        severity: 'P2'
      })

    const incidentId = incident.body.data._id

    const response = await request(app)
      .post(`/api/incidents/${incidentId}/timeline`)
      .send({
        event: 'Investigation started',
        updatedBy: 'Indhu'
      })

    expect(response.statusCode).toBe(200)
    expect(response.body.success).toBe(true)
    expect(response.body.data.length).toBe(1)
    expect(response.body.data[0].event).toBe('Investigation started')
  })

  // 8. Add action item
  test('POST /api/incidents/:id/action-items should add an action item', async () => {
    const incident = await request(app)
      .post('/api/incidents')
      .send({
        title: 'Action Item Test Incident',
        description: 'Testing action item functionality.',
        severity: 'P2'
      })

    const incidentId = incident.body.data._id

    const response = await request(app)
      .post(`/api/incidents/${incidentId}/action-items`)
      .send({
        title: 'Add database monitoring',
        owner: 'Indhu',
        priority: 'High'
      })

    expect(response.statusCode).toBe(201)
    expect(response.body.success).toBe(true)
    expect(response.body.data.length).toBe(1)
    expect(response.body.data[0].title).toBe(
      'Add database monitoring'
    )
  })

  // 9. Update action item
  test('PUT /api/incidents/:id/action-items/:actionItemId should update an action item', async () => {
    const incident = await request(app)
      .post('/api/incidents')
      .send({
        title: 'Action Item Update Test',
        description: 'Testing action item updates.',
        severity: 'P2'
      })

    const incidentId = incident.body.data._id

    const actionItemResponse = await request(app)
      .post(`/api/incidents/${incidentId}/action-items`)
      .send({
        title: 'Configure database monitoring',
        owner: 'Indhu',
        priority: 'Medium'
      })

    const actionItemId = actionItemResponse.body.data[0]._id

    const response = await request(app)
      .put(`/api/incidents/${incidentId}/action-items/${actionItemId}`)
      .send({
        completed: true,
        priority: 'High'
      })

    expect(response.statusCode).toBe(200)
    expect(response.body.success).toBe(true)
    expect(response.body.data.completed).toBe(true)
    expect(response.body.data.priority).toBe('High')
  })

  // 10. Dashboard statistics
  test('GET /api/incidents/dashboard/stats should return dashboard statistics', async () => {
    const response = await request(app)
      .get('/api/incidents/dashboard/stats')

    expect(response.statusCode).toBe(200)
    expect(response.body.success).toBe(true)
    expect(response.body.data).toBeDefined()
    expect(response.body.data.totalIncidents).toBeDefined()
  })

})
