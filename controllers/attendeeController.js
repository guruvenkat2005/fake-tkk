const Attendee = require('../models/Attendee');

// Register QR code
exports.registerQR = async (req, res) => {
    try {
        const { code } = req.body;
        const registeredBy = 'TKK User';

        // Validate input
        if (!code) {
            return res.status(400).json({ success: false, message: 'QR code is required.' });
        }

        // Check if the QR code already exists
        const attendee = await Attendee.findOne({ code });
        
        if (!attendee) {
            return res.status(404).json({ success: false, message: 'Wrong QR' });
        }

        if (attendee.status === 'registered') {
            return res.status(400).json({ success: false, message: 'QR code already registered.',
                data: {
                    status: attendee.status,
                    registeredAt: attendee.registeredAt,
                    registeredBy: attendee.registeredBy
                }
             });
        }

        if (attendee.status === 'redeemed') {
            return res.status(400).json({ success: false, message: 'QR code already redeemed.',
                data: {
                    status: attendee.status,
                    registeredAt: attendee.registeredAt,
                    registeredBy: attendee.registeredBy,
                    redeemedAt: attendee.redeemedAt,
                    redeemedBy: attendee.redeemedBy
                }
             });
        }

        attendee.status = 'registered';
        attendee.registeredAt = new Date();
        attendee.registeredBy = registeredBy;

        await attendee.save();

        res.status(200).json({
            success: true,
            message: 'QR code registered successfully.',
            data: attendee
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Internal server error.', error: error.message });
    }
};

exports.redeemQR = async (req, res) => {
    try {
        const { code } = req.body;
        const redeemedBy = 'TKK User';

        if (!code) {
            return res.status(400).json({ success: false, message: 'QR code is required.' });
        }

        const attendee = await Attendee.findOne({ code });

        if (!attendee) {
            return res.status(404).json({ success: false, message: 'Wrong QR' });
        }

        if (attendee.status === 'pending') {
            return res.status(400).json({ success: false, message: 'QR not registered yet.'});
        }

        if (attendee.status === 'redeemed') {
            return res.status(400).json({ success: false, message: 'QR code already redeemed.',
                data: {
                    redeemedAt: attendee.redeemedAt,
                    redeemedBy: attendee.redeemedBy
                }
             });
        }

        attendee.status = 'redeemed';
        attendee.redeemedAt = new Date();
        attendee.redeemedBy = redeemedBy;

        await attendee.save();

        res.json({
            success: true,
            message: 'QR code redeemed successfully.',
            data: attendee
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Internal server error.', error: error.message });
    }
};

exports.getStats = async (req, res) => {
    try {
        const totalPending = await Attendee.countDocuments({ status:'pending' });
        const totalRegistered = await Attendee.countDocuments({ status: 'registered' });
        const totalRedeemed = await Attendee.countDocuments({ status: 'redeemed' });
        const totalAttendees = await Attendee.countDocuments();

        const recentRegistrations = await Attendee.find({ status: 'registered' })
            .sort({ registeredAt: -1 })
            .limit(10)
            .select('code registeredAt registeredBy');

        const recentRedemptions = await Attendee.find({ status: 'redeemed' })
            .sort({ redeemedAt: -1 })
            .limit(10)
            .select('code redeemedAt redeemedBy');
        
        res.json({
            success: true,
            data: {
                stats: {
                    totalAttendees,
                    totalPending,
                    totalRegistered,
                    totalRedeemed,
                    pendingRedemption: totalRegistered
                },
                recentActivities: {
                    registrations: recentRegistrations,
                    redemptions: recentRedemptions
                }
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Internal server error.', error: error.message });
    }
};

exports.getAllAttendees = async (req, res) => {
    try {
        const { page = 1, limit = 50, status } = req.query;
        const query = status ? { status } : {};

        const attendees = await Attendee.aggregate([
            { $match: query },
            {
                $addFields: {
                    codeNumber: {
                        $toInt: { $substr: ['$code', 4, -1] }
                    }
                }
    },
            { $sort: { codeNumber: 1 } },
            { $skip: (page - 1) * limit },
            { $limit: limit * 1 },
            {
                $project: {
                    codeNumber: 0
                }
            }
        ]);

        const total = await Attendee.countDocuments(query);

        res.json({
            success: true,
            data: {
                attendees,
                pagination: {
                    currentPage: page,
                    totalPages: Math.ceil(total / limit),
                    totalRecords: total
                }
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Internal server error.', error: error.message });
    }
};
