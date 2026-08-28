import { Router } from 'express'
import { requireAuth, requireAdmin } from '../middleware/auth.js'
import { listResources, getResource, createResource, getResourceAvailability } from '../controllers/resourceController.js'

const router = Router()
router.get('/', listResources)
router.get('/:id', getResource)
router.post('/', requireAuth, requireAdmin, createResource)
router.get('/:id/availability', getResourceAvailability)
export default router
