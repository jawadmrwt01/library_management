const router = require('express').Router();
const pool = require('../db');

// runs several queries together: all succeed, or none are saved
async function transaction(work) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await work(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

const list = `SELECT br.*, b.title, m.name AS member_name FROM borrowings br
  JOIN books b ON b.id = br.book_id JOIN members m ON m.id = br.member_id`;

// READ all
router.get('/', async (req, res) => {
  const result = await pool.query(`${list} ORDER BY br.id`);
  res.json(result.rows);
});

// READ one
router.get('/:id', async (req, res) => {
  const result = await pool.query(`${list} WHERE br.id = $1`, [req.params.id]);
  if (!result.rows[0]) return res.status(404).json({ error: 'Record not found' });
  res.json(result.rows[0]);
});

// ISSUE a book
router.post('/', async (req, res) => {
  const { book_id, member_id, due_date } = req.body || {};
  const today = new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD
  if (!Number.isInteger(book_id) || !Number.isInteger(member_id) ||
      !/^\d{4}-\d{2}-\d{2}$/.test(due_date) || due_date < today) {
    return res.status(400).json({ error: 'book_id, member_id and a future due_date are required' });
  }
  const record = await transaction(async (db) => {
    const book = await db.query(
      'UPDATE books SET available_copies = available_copies - 1 WHERE id = $1 AND available_copies > 0', [book_id]);
    if (!book.rowCount) return null;
    const result = await db.query(
      'INSERT INTO borrowings (book_id, member_id, due_date) VALUES ($1, $2, $3) RETURNING *',
      [book_id, member_id, due_date]);
    return result.rows[0];
  });
  if (!record) return res.status(400).json({ error: 'Book not available' });
  res.status(201).json(record);
});

// RETURN a book
router.put('/:id/return', async (req, res) => {
  const record = await transaction(async (db) => {
    const result = await db.query(
      'UPDATE borrowings SET return_date = CURRENT_DATE WHERE id = $1 AND return_date IS NULL RETURNING *',
      [req.params.id]);
    const row = result.rows[0];
    if (row) await db.query('UPDATE books SET available_copies = available_copies + 1 WHERE id = $1', [row.book_id]);
    return row;
  });
  if (!record) return res.status(404).json({ error: 'No issued book found for this record' });
  res.json(record);
});

// DELETE a wrong entry
router.delete('/:id', async (req, res) => {
  const record = await transaction(async (db) => {
    const result = await db.query('DELETE FROM borrowings WHERE id = $1 RETURNING *', [req.params.id]);
    const row = result.rows[0];
    if (row && !row.return_date) {
      await db.query('UPDATE books SET available_copies = available_copies + 1 WHERE id = $1', [row.book_id]);
    }
    return row;
  });
  if (!record) return res.status(404).json({ error: 'Record not found' });
  res.json({ message: 'Record deleted' });
});

module.exports = router;