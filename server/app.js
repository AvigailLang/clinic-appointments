const express = require('express');
const cors = require('cors');

const queueRoutes = require('./routes/queueRoutes');

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/queues', queueRoutes);

module.exports = app;
