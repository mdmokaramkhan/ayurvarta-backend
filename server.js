require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const hpp = require('hpp');
const { sequelize } = require('./src/db');
const { notFound, errorHandler } = require('./src/middleware/errorHandler');

const app = express();
app.use(helmet());
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());
app.use(hpp());

const authLimiter = rateLimit({ windowMs: 60 * 1000, max: 30 });
app.use('/api/auth', authLimiter);

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/users', require('./src/routes/users'));
app.use('/api/auth', require('./src/routes/auth'));
app.use('/api/doctors', require('./src/routes/doctors'));
app.use('/api/bookings', require('./src/routes/bookings'));
app.use('/api/goals', require('./src/routes/goals'));
app.use('/api/goals', require('./src/routes/goals_analytics'));
app.use('/api/patients', require('./src/routes/patients'));

app.use(notFound);
app.use(errorHandler);

async function start() {
  const port = process.env.PORT || 3000;
  try {
    await sequelize.authenticate();
    await sequelize.sync();
    app.listen(port, () => console.log(`Server listening on :${port}`));
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

start();

module.exports = app;
