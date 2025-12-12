require('dotenv').config();
const express = require('express');
const nodemailer = require('nodemailer');
const cors = require('cors');
const twilio = require('twilio');

const app = express();
app.use(cors());
app.use(express.json());

// Configure constants with better error checking
const PORT = process.env.PORT || 3000;
const STORE_PHONE = process.env.STORE_PHONE || '8590631003';
const FORMATTED_PHONE = '+91' + STORE_PHONE;

// Initialize Twilio with error handling
let twilioClient;
try {
    twilioClient = twilio(
        process.env.TWILIO_ACCOUNT_SID,
        process.env.TWILIO_AUTH_TOKEN
    );
    console.log('Twilio client initialized');
} catch (err) {
    console.error('Twilio initialization failed:', err);
}

// Test endpoint to verify everything is working
app.get('/test', (req, res) => {
    res.json({
        env: {
            sid: process.env.TWILIO_ACCOUNT_SID ? 'Set' : 'Missing',
            token: process.env.TWILIO_AUTH_TOKEN ? 'Set' : 'Missing',
            phone: process.env.TWILIO_PHONE_NUMBER,
            waphone: process.env.TWILIO_WHATSAPP_NUMBER
        },
        storePhone: FORMATTED_PHONE
    });
});

// Send notifications endpoint with detailed error handling
app.post('/send-order-notification', async (req, res) => {
    try {
        const { orderNo, order } = req.body;
        
        const message = `
New Order #${orderNo} Received!
---------------------------
Customer: ${order.houseName}
City: ${order.city}
Amount: $${order.cartItems.reduce((sum, item) => sum + item.total, 0).toFixed(2)}
Items: ${order.cartItems.map(item => `${item.name} x${item.qty}`).join(', ')}
---------------------------`;

        console.log('Attempting to send notifications to:', FORMATTED_PHONE);

        // Send SMS
        const smsResult = await twilioClient.messages.create({
            body: message,
            from: process.env.TWILIO_PHONE_NUMBER,
            to: FORMATTED_PHONE
        });
        console.log('SMS sent successfully:', smsResult.sid);

        // Send WhatsApp
        const waResult = await twilioClient.messages.create({
            body: message,
            from: `whatsapp:${process.env.TWILIO_WHATSAPP_NUMBER}`,
            to: `whatsapp:${FORMATTED_PHONE}`
        });
        console.log('WhatsApp sent successfully:', waResult.sid);

        res.json({ 
            success: true,
            sms: smsResult.sid,
            whatsapp: waResult.sid,
            phone: FORMATTED_PHONE
        });

    } catch (err) {
        console.error('Notification error:', err.code, err.message);
        res.status(500).json({ 
            success: false, 
            error: err.message,
            code: err.code
        });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log('Store phone configured as:', FORMATTED_PHONE);
});