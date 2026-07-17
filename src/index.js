const express = require('express');
const dayjs = require('dayjs');
const { v4: uuid } = require('uuid');

const app = express();
const BOOT_ID = uuid();

app.get('/', (_req, res) => {
  res.json({ service: 'xo-nirvana-sandbox', bootId: BOOT_ID, at: dayjs().toISOString() });
});

app.listen(process.env.PORT || 3000, '0.0.0.0');
