module.exports = (err, req, res, next) => {
  console.error(err.message);
  if (err.code === '23505') return res.status(400).json({ error: 'Already exists' });
  if (err.code === '23503') return res.status(400).json({ error: 'Record is in use or linked ID is wrong' });
  if (err.code?.startsWith('22')) return res.status(400).json({ error: 'Invalid value' });
  if (err.status === 400) return res.status(400).json({ error: 'Invalid JSON' });
  res.status(500).json({ error: 'Server error' });
};