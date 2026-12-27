const router = require('express').Router();
const pool = require('../db');

// checks the data sent for a member
function checkMember(req, res, next) {
  const { name, email, phone = '' } = req.body || {};
  if (typeof name !== 'string' || !name.trim() ||
      typeof email !== 'string' || !/^\S+@\S+\.\S+$/.test(email.trim()) ||
      typeof phone !== 'string' || phone.length > 20) {
    return res.status(400).json({ error: 'Valid name and email are required' });
  }
  next();
}

function notFound(res) {
  res.status(404).json({ error: 'Member not found' });
}

// READ all
router.get('/', async (req, res) => {
  const result = await pool.query('SELECT * FROM members ORDER BY id');
  res.json(result.rows);
});

// READ one
router.get('/:id', async (req, res) => {
  const result = await pool.query('SELECT * FROM members WHERE id = $1', [req.params.id]);
  if (!result.rows[0]) return notFound(res);
  res.json(result.rows[0]);
});

// CREATE
router.post('/', checkMember, async (req, res) => {
  const { name, email, phone = '' } = req.body;
  const result = await pool.query(
    'INSERT INTO members (name, email, phone) VALUES ($1, $2, $3) RETURNING *',
    [name.trim(), email.trim(), phone]);
  res.status(201).json(result.rows[0]);
});

// UPDATE
router.put('/:id', checkMember, async (req, res) => {
  const { name, email, phone = '' } = req.body;
  const result = await pool.query(
    'UPDATE members SET name = $1, email = $2, phone = $3 WHERE id = $4 RETURNING *',
    [name.trim(), email.trim(), phone, req.params.id]);
  if (!result.rows[0]) return notFound(res);
  res.json(result.rows[0]);
});

// DELETE
router.delete('/:id', async (req, res) => {
  const result = await pool.query('DELETE FROM members WHERE id = $1 RETURNING *', [req.params.id]);
  if (!result.rows[0]) return notFound(res);
  res.json({ message: 'Member deleted' });
});

module.exports = router;