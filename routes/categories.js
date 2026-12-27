const router = require('express').Router();
const pool = require('../db');

// checks that the name is not empty
function checkName(req, res, next) {
  const name = req.body?.name;
  if (typeof name !== 'string' || !name.trim()) {
    return res.status(400).json({ error: 'Name is required' });
  }
  next();
}

function notFound(res) {
  res.status(404).json({ error: 'Category not found' });
}

// READ all
router.get('/', async (req, res) => {
  const result = await pool.query('SELECT * FROM categories ORDER BY id');
  res.json(result.rows);
});

// READ one
router.get('/:id', async (req, res) => {
  const result = await pool.query('SELECT * FROM categories WHERE id = $1', [req.params.id]);
  if (!result.rows[0]) return notFound(res);
  res.json(result.rows[0]);
});

// CREATE
router.post('/', checkName, async (req, res) => {
  const result = await pool.query(
    'INSERT INTO categories (name) VALUES ($1) RETURNING *', [req.body.name.trim()]);
  res.status(201).json(result.rows[0]);
});

// UPDATE
router.put('/:id', checkName, async (req, res) => {
  const result = await pool.query(
    'UPDATE categories SET name = $1 WHERE id = $2 RETURNING *', [req.body.name.trim(), req.params.id]);
  if (!result.rows[0]) return notFound(res);
  res.json(result.rows[0]);
});

// DELETE
router.delete('/:id', async (req, res) => {
  const result = await pool.query('DELETE FROM categories WHERE id = $1 RETURNING *', [req.params.id]);
  if (!result.rows[0]) return notFound(res);
  res.json({ message: 'Category deleted' });
});

module.exports = router;