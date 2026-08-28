import { Router } from 'express'
import { requireAuth } from '../middleware/auth.js'
import { listBookings, createBooking, cancelBooking } from '../controllers/bookingController.js'

const router = Router()
router.get('/', requireAuth, listBookings)
router.post('/', requireAuth, createBooking)
router.delete('/:id', requireAuth, cancelBooking)
export default router
