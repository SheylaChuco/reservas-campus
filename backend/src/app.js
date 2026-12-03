const express = require('express');
const cors = require('cors');
const env = require('./config/env');

const app = express();

app.use(cors({ origin: env.CORS_ORIGIN }));
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ ok: true });
});

module.exports = app;
