const express = require('express');
const fs = require('fs/promises');
const path = require('path');

const router = express.Router();
const DATA_PATH = path.join(__dirname, '../../../data/items.json');
const DEFAULT_PAGE_SIZE = 10;

/**
 * Async utility to read items data
 * (Fixes blocking fs.readFileSync issue)
 */
async function readData() {
  const raw = await fs.readFile(DATA_PATH, 'utf-8');
  return JSON.parse(raw);
}

/**
 * Async utility to write items data
 */
async function writeData(data) {
  await fs.writeFile(DATA_PATH, JSON.stringify(data, null, 2));
}

/**
 * GET /api/items
 * Supports:
 *  - q     → search by name (case-insensitive)
 *  - limit → backward-compatible limit
 *  - page  → pagination (new)
 */
router.get('/', async (req, res, next) => {
  try {
    const data = await readData();

    const q = req.query.q ? req.query.q.toLowerCase() : '';
    const limit = req.query.limit ? parseInt(req.query.limit, 10) : null;
    const page = req.query.page ? parseInt(req.query.page, 10) : null;

    let results = data;

    // Improved search (still simple, but cleaner)
    if (q) {
      results = results.filter(item =>
        typeof item.name === "string" &&
        item.name.toLowerCase().includes(q)
      );

    }


    // New: pagination (preferred if page is present)
    if (page) {
      const start = (page - 1) * DEFAULT_PAGE_SIZE;
      const paginated = results.slice(start, start + DEFAULT_PAGE_SIZE);

      return res.json({
        items: paginated,
        total: results.length
      });
    }

    // Backward compatibility: limit still works
    if (limit) {
      results = results.slice(0, limit);
    }

    res.json(results);
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/items/:id
 * (Unchanged behavior, async I/O)
 */
router.get('/:id', async (req, res, next) => {
  try {
    const data = await readData();
    const item = data.find(i => i.id === parseInt(req.params.id, 10));

    if (!item) {
      const err = new Error('Item not found');
      err.status = 404;
      throw err;
    }

    res.json(item);
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/items
 * (Still intentionally light on validation as per assignment)
 */
router.post('/', async (req, res, next) => {
  try {
    const item = req.body;

    const data = await readData();
    item.id = Date.now();

    data.push(item);
    await writeData(data);

    res.status(201).json(item);
  } catch (err) {
    next(err);
  }
});

module.exports = router;