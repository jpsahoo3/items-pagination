const express = require('express');
const fs = require('fs/promises');
const fsSync = require('fs');
const path = require('path');

const router = express.Router();
const DATA_PATH = path.join(__dirname, '../../../data/items.json');

let cachedStats = null;

/**
 * Compute stats from items file
 */
async function computeStats() {
  const raw = await fs.readFile(DATA_PATH, 'utf-8');
  const items = JSON.parse(raw);

  const totalItems = items.length;
  const averagePrice =
    totalItems === 0
      ? 0
      : items.reduce((sum, item) => sum + item.price, 0) / totalItems;

  return {
    totalItems,
    averagePrice
  };
}

/**
 * GET /api/stats
 * Uses cached stats unless file has changed
 */
router.get('/', async (req, res, next) => {
  try {
    if (!cachedStats) {
      cachedStats = await computeStats();
    }
    res.json(cachedStats);
  } catch (err) {
    next(err);
  }
});

/**
 * Invalidate cache when data file changes
 */
fsSync.watchFile(DATA_PATH, () => {
  cachedStats = null;
});

module.exports = router;
