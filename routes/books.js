const router = require('express').Router();
const pool = require('../db');

// checks the data sent for a book
function checkBook(req, res, next) {
  const { category_id, title, author, total_copies } = req.body || {};
  if (!Number.isInteger(category_id) || !String(title || '').trim() ||
      !String(author || '').trim() || !Number.isInteger(total_copies) || total_copies < 0) {
    return res.status(400).json({ error: 'category_id, title, author and total_copies are required' });
  }
  next();
}

function notFound(res) {
  res.status(404).json({ error: 'Book not found' });
}

// READ all, with search by title
router.get('/', async (req, res) => {
  const result = await pool.query(
    'SELECT * FROM books WHERE title ILIKE $1 ORDER BY id', [`%${req.query.search || ''}%`]);
  res.json(result.rows);
});

// READ one
router.get('/:id', async (req, res) => {
  const result = await pool.query('SELECT * FROM books WHERE id = $1', [req.params.id]);
  if (!result.rows[0]) return notFound(res);
  res.json(result.rows[0]);
});

// CREATE: at first, all copies are available
router.post('/', checkBook, async (req, res) => {
  const { category_id, title, author, total_copies } = req.body;
  const result = await pool.query(
    `INSERT INTO books (category_id, title, author, total_copies, available_copies)
     VALUES ($1, $2, $3, $4, $4) RETURNING *`,
    [category_id, title.trim(), author.trim(), total_copies]);
  res.status(201).json(result.rows[0]);
});

// UPDATE: available copies change by the same amount as total copies
router.put('/:id', checkBook, async (req, res) => {
  const { category_id, title, author, total_copies } = req.body;
  const result = await pool.query(
    `UPDATE books SET category_id = $1, title = $2, author = $3,
     available_copies = available_copies + ($4 - total_copies), total_copies = $4
     WHERE id = $5 AND $4 >= total_copies - available_copies RETURNING *`,
    [category_id, title.trim(), author.trim(), total_copies, req.params.id]);
  if (!result.rows[0]) { const f = await pool.query('SELECT 1 FROM books WHERE id = $1', [req.params.id]); return f.rows[0] ? res.status(400).json({ error: 'Total copies cannot be less than issued copies' }) : notFound(res); }
  res.json(result.rows[0]);
});

// DELETE
router.delete('/:id', async (req, res) => {
  const result = await pool.query('DELETE FROM books WHERE id = $1 RETURNING *', [req.params.id]);
  if (!result.rows[0]) return notFound(res);
  res.json({ message: 'Book deleted' });
});

module.exports = router;
