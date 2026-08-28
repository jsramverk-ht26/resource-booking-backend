import { Router } from 'express'
import { requireAuth } from '../middleware/auth.js'
import { listComments, createComment } from '../controllers/commentController.js'

const router = Router()
router.get('/:bookingId/comments', requireAuth, listComments)
router.post('/:bookingId/comments', requireAuth, createComment)
export default router
