import { Router, Request, Response } from 'express'
import {
  upsertContact,
  deleteContact,
  deleteContactById,
  createContact,
  getContacts,
} from '../controllers/deviceController'

const router = Router()

// GET /api/contacts - Get all of the owner's emergency contacts
router.get('/', getContacts)

// POST /api/contacts - Append a contact to the list
router.post('/', createContact)

// Legacy fixed-slot routes, still used by the mobile app
router.put('/primary', upsertContact)
router.put('/secondary', upsertContact)
router.delete('/primary', deleteContact)
router.delete('/secondary', deleteContact)

// DELETE /api/contacts/:id - Must stay after the slot routes above
router.delete('/:id', deleteContactById)

export default router
