const mongoose = require('mongoose');
const Attendee = require('./models/Attendee');
require('dotenv').config();

mongoose.connect(process.env.MONGO_URI);

const addPreLoadedQRCodes = async () => {
    try {
        await Attendee.deleteMany({}); 
        // Clear existing attendees
        const preloadedQRCodes = [];

        for (let i = 1; i <= 10; i++) {
            const qrCode = `TKK-${i.toString().padStart(3, '0')}`;
            preloadedQRCodes.push({
                code: qrCode,
                status: 'pending',
                registeredBy: null,
                registeredAt: null
            });
        }
        
        const result = await Attendee.insertMany(preloadedQRCodes);
        console.log(`Added ${result.length} preloaded QR codes.`);
    // Show sample QR codes
        console.log('Sample QR Codes:', preloadedQRCodes.slice(0, 5));
        mongoose.connection.close();
    } catch (error) {
        console.error('Error adding preloaded QR codes:', error);
        mongoose.connection.close();
    }
};
addPreLoadedQRCodes();