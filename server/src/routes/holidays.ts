import { Router } from 'express'
import { requireAuth } from '../middleware/auth'
import { getHolidays } from '../utils/holidays'
import { BOOKING_DAYS, addDays, todaySarajevo } from '../utils/time'

const router = Router()

// INS-15: the holidays a student could meet on the booking page (today → +30 days),
// e.g. [{ "date": "2027-01-01", "name": "New Year's Day" }]. [] when there are none.
router.get('/', requireAuth, async (_req, res) => {
  const today = todaySarajevo()
  res.json(await getHolidays(today, addDays(today, BOOKING_DAYS)))
})

export default router
