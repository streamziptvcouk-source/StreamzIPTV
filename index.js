const express = require('express');
const cors = require('cors');
const { createClient } = require('@supabase/supabase-js');
const axios = require('axios');

const app = express();
const PORT = 5000;

app.use(cors({ origin: '*', methods: ['GET', 'POST'], allowedHeaders: ['Content-Type'] }));
app.use(express.json());

// --- CONFIGURATION ---
const SUPABASE_URL = 'https://tjasmodqjdrefanrfrvn.supabase.co'; 
const SUPABASE_KEY = 'sb_publishable_5fXgEFNFYXvLnv6GO_sB-A_PCPNJyKi';
const PAYSTACK_SECRET = 'sk_test_3e295d90018bc92b2fee3038ad50e2f49e6b9343';

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

app.get('/', (req, res) => {
    res.send('🚀 StreamzIPtv Server is ONLINE! Database: Connected | Payments: Ready.');
});

app.post('/paystack-initialize', async (req, res) => {
    try {
        const { email, plan, amount } = req.body;
        if (!email) return res.status(400).json({ success: false, message: "Email is required" });

        await supabase.from('orders').insert([{ email, plan, amount, status: 'Pending' }]);

        const response = await axios.post('https://api.paystack.co/transaction/initialize', {
            email: email,
            amount: parseInt(amount) * 100, 
            currency: "KES",
            callback_url: "http://localhost:5000/payment-webhook" 
        }, { headers: { Authorization: `Bearer ${PAYSTACK_SECRET}` } });

        res.json({ success: true, authorization_url: response.data.data.authorization_url });
    } catch (error) {
        const detailedError = error.response ? error.response.data.message : error.message;
        console.error("❌ Payment System Error:", detailedError);
        res.status(500).json({ success: false, message: "Paystack Error: " + detailedError });
    }
});

app.post('/payment-webhook', async (req, res) => {
    console.log("\n🔔 PAYMENT NOTIFICATION RECEIVED for StreamzIPtv!");
    res.send('OK');
});

app.listen(PORT, '0.0.0.0', () => {
    console.log('--------------------------------------------------');
    console.log(`🚀 STREAMZ IPtv SERVER IS LIVE ON http://localhost:${PORT}`);
    console.log('--------------------------------------------------');
});
