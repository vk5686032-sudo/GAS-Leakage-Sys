import { Router, Request, Response } from 'express'
import {
  appendContactFromLegacySlot,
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

// Legacy routes now append too, so old clients cannot overwrite saved contacts.
router.put('/primary', appendContactFromLegacySlot)
router.put('/secondary', appendContactFromLegacySlot)
router.delete('/primary', deleteContact)
router.delete('/secondary', deleteContact)

// DELETE /api/contacts/:id - Must stay after the slot routes above
router.delete('/:id', deleteContactById)

export default router
