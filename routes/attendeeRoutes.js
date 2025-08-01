const express = require('express');
const router = express.Router();
const attendeeController = require('../controllers/attendeeController');

router.post('/register', attendeeController.registerQR);
router.post('/redeem', attendeeController.redeemQR);
router.get('/stats', attendeeController.getStats);
router.get('/all', attendeeController.getAllAttendees);

module.exports = router;
