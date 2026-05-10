const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, '.')));

// Routes

// Get all products
app.get('/api/products', (req, res) => {
    const productsPath = path.join(__dirname, 'data', 'products.json');
    fs.readFile(productsPath, 'utf8', (err, data) => {
        if (err) {
            console.error('Error reading products:', err);
            return res.status(500).json({ error: 'Failed to fetch products' });
        }
        try {
            const products = JSON.parse(data);
            res.json(products);
        } catch (parseError) {
            console.error('Error parsing products:', parseError);
            res.status(500).json({ error: 'Failed to parse products' });
        }
    });
});

// Subscribe to newsletter
app.post('/api/subscribe', (req, res) => {
    const { email } = req.body;
    if (!email) {
        return res.status(400).json({ error: 'Email is required' });
    }

    // In a real app, this would save to a database.
    // Here we'll just log it to a file.
    const logEntry = `${new Date().toISOString()} - ${email}\n`;
    const logPath = path.join(__dirname, 'data', 'subscriptions.log');

    fs.appendFile(logPath, logEntry, (err) => {
        if (err) {
            console.error('Error saving subscription:', err);
            return res.status(500).json({ error: 'Failed to subscribe' });
        }
        console.log(`New subscription: ${email}`);
        res.json({ message: 'Subscription successful', email });
    });
});

// Serve index.html for root
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Start server
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
