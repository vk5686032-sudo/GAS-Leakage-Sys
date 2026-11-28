import { Router, Request, Response } from 'express'
import { upsertContact, deleteContact, getContacts } from '../controllers/deviceController'

const router = Router()

// GET /api/contacts - Get owner's two contact slots
router.get('/', getContacts)

// PUT /api/contacts/primary - Create or update primary contact
router.put('/primary', upsertContact)

// PUT /api/contacts/secondary - Create or update secondary contact
router.put('/secondary', upsertContact)

// DELETE /api/contacts/primary - Delete primary contact
router.delete('/primary', deleteContact)

// DELETE /api/contacts/secondary - Delete secondary contact
router.delete('/secondary', deleteContact)

export default router