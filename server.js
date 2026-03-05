/* ============================================
   NezStartup — Backend Server
   Node.js + Express
   ============================================ */

const express = require('express');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// ============================================
// Middleware
// ============================================

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static frontend files from /public
app.use(express.static(path.join(__dirname, 'public')));

// Simple request logger
app.use((req, res, next) => {
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] ${req.method} ${req.url}`);
    next();
});

// CORS headers (adjust origin in production)
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Headers', 'Content-Type');
    res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    if (req.method === 'OPTIONS') return res.sendStatus(200);
    next();
});

// ============================================
// Data Store (JSON file-based)
// In production, replace with a real database
// (e.g., MongoDB, PostgreSQL, etc.)
// ============================================

const DATA_DIR = path.join(__dirname, 'data');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
}

function readJSON(filename) {
    const filepath = path.join(DATA_DIR, filename);
    if (!fs.existsSync(filepath)) {
        fs.writeFileSync(filepath, JSON.stringify([], null, 2));
    }
    const raw = fs.readFileSync(filepath, 'utf-8');
    return JSON.parse(raw);
}

function writeJSON(filename, data) {
    const filepath = path.join(DATA_DIR, filename);
    fs.writeFileSync(filepath, JSON.stringify(data, null, 2));
}

// ============================================
// API Routes
// ============================================

// --- Newsletter / Email Signup ---
app.post('/api/subscribe', (req, res) => {
    try {
        const { email } = req.body;

        // Validation
        if (!email || !email.includes('@') || !email.includes('.')) {
            return res.status(400).json({
                success: false,
                message: 'Please provide a valid email address.'
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        // Load existing subscribers
        const subscribers = readJSON('subscribers.json');

        // Check for duplicates
        if (subscribers.find(s => s.email === normalizedEmail)) {
            return res.status(409).json({
                success: false,
                message: 'This email is already subscribed.'
            });
        }

        // Save new subscriber
        subscribers.push({
            id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
            email: normalizedEmail,
            subscribedAt: new Date().toISOString(),
            source: 'website'
        });

        writeJSON('subscribers.json', subscribers);

        console.log(`✅ New subscriber: ${normalizedEmail}`);

        res.status(201).json({
            success: true,
            message: 'Welcome aboard! You\'re now subscribed.'
        });

    } catch (error) {
        console.error('Subscribe error:', error);
        res.status(500).json({
            success: false,
            message: 'Something went wrong. Please try again.'
        });
    }
});

// --- Contact Form ---
app.post('/api/contact', (req, res) => {
    try {
        const { name, email, role, message } = req.body;

        // Validation
        if (!name || !email || !message) {
            return res.status(400).json({
                success: false,
                message: 'Please fill in all required fields (name, email, message).'
            });
        }

        if (!email.includes('@') || !email.includes('.')) {
            return res.status(400).json({
                success: false,
                message: 'Please provide a valid email address.'
            });
        }

        const contacts = readJSON('contacts.json');

        contacts.push({
            id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
            name: name.trim(),
            email: email.trim().toLowerCase(),
            role: role ? role.trim() : 'Not specified',
            message: message.trim(),
            submittedAt: new Date().toISOString(),
            status: 'new'
        });

        writeJSON('contacts.json', contacts);

        console.log(`✅ New contact form from: ${name} (${email})`);

        res.status(201).json({
            success: true,
            message: 'Thank you! We\'ll be in touch soon.'
        });

    } catch (error) {
        console.error('Contact error:', error);
        res.status(500).json({
            success: false,
            message: 'Something went wrong. Please try again.'
        });
    }
});

// --- Get subscriber count (public stat) ---
app.get('/api/stats', (req, res) => {
    try {
        const subscribers = readJSON('subscribers.json');
        const contacts = readJSON('contacts.json');

        res.json({
            success: true,
            data: {
                subscriberCount: subscribers.length,
                contactCount: contacts.length
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Could not load stats.' });
    }
});

// --- Admin: List subscribers (protect in production!) ---
app.get('/api/admin/subscribers', (req, res) => {
    // ⚠️ In production, add authentication middleware here
    const apiKey = req.headers['x-api-key'];
    if (apiKey !== process.env.ADMIN_API_KEY && process.env.ADMIN_API_KEY) {
        return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    try {
        const subscribers = readJSON('subscribers.json');
        res.json({ success: true, count: subscribers.length, data: subscribers });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Could not load subscribers.' });
    }
});

// --- Admin: List contacts (protect in production!) ---
app.get('/api/admin/contacts', (req, res) => {
    const apiKey = req.headers['x-api-key'];
    if (apiKey !== process.env.ADMIN_API_KEY && process.env.ADMIN_API_KEY) {
        return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    try {
        const contacts = readJSON('contacts.json');
        res.json({ success: true, count: contacts.length, data: contacts });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Could not load contacts.' });
    }
});

// ============================================
// Catch-all: Serve index.html for SPA routes
// ============================================

app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ============================================
// Start Server
// ============================================

app.listen(PORT, () => {
    console.log('');
    console.log('  ╔═══════════════════════════════════════╗');
    console.log('  ║                                       ║');
    console.log(`  ║   🚀 NezStartup server running        ║`);
    console.log(`  ║   → http://localhost:${PORT}              ║`);
    console.log('  ║                                       ║');
    console.log('  ╚═══════════════════════════════════════╝');
    console.log('');
});
