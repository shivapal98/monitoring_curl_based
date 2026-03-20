const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const axios = require('axios');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3001;
const DATA_FILE = path.join(__dirname, 'monitor_data.json');

app.use(cors());
app.use(bodyParser.json());

// Initialize data file if not exists
if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify({ targets: [], history: {} }));
}

// Function to load data
const loadData = () => {
    try {
        const data = fs.readFileSync(DATA_FILE);
        return JSON.parse(data);
    } catch (err) {
        console.error("Error reading data file:", err);
        return { targets: [], history: {} };
    }
};

// Function to save data
const saveData = (data) => {
    try {
        fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
    } catch (err) {
        console.error("Error writing data file:", err);
    }
};

// Monitoring Logic
const monitorTargets = async () => {
    const data = loadData();
    const now = new Date().toISOString();

    for (const target of data.targets) {
        try {
            const start = Date.now();
            await axios.get(target, { timeout: 5000 });
            const duration = Date.now() - start;

            if (!data.history[target]) {
                data.history[target] = [];
            }
            data.history[target].push({ timestamp: now, status: 200, latency: duration });
        } catch (error) {
            const status = error.response ? error.response.status : 503;
            const duration = 0;
            if (!data.history[target]) {
                data.history[target] = [];
            }
            data.history[target].push({ timestamp: now, status: status, latency: duration });
        }
        // Keep history manageable (e.g., last 100 entries)
        if (data.history[target].length > 100) {
            data.history[target] = data.history[target].slice(-100);
        }
    }
    saveData(data);
};

// Polling interval: 2 seconds
setInterval(monitorTargets, 2000);

// API Endpoints
app.get('/api/targets', (req, res) => {
    const data = loadData();
    res.json(data.targets);
});

app.post('/api/targets', (req, res) => {
    const { url } = req.body;
    if (!url) {
        return res.status(400).json({ error: 'URL is required' });
    }
    const data = loadData();
    if (!data.targets.includes(url)) {
        data.targets.push(url);
        data.history[url] = [];
        saveData(data);
    }
    res.json({ message: 'Target added', targets: data.targets });
});

app.delete('/api/targets', (req, res) => {
    const { url } = req.body;
    if (!url) {
        return res.status(400).json({ error: 'URL is required' });
    }
    const data = loadData();
    data.targets = data.targets.filter(t => t !== url);
    delete data.history[url];
    saveData(data);
    res.json({ message: 'Target removed', targets: data.targets });
});

app.get('/api/history', (req, res) => {
    const data = loadData();
    res.json(data.history);
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
