const express = require('express');
const app = express();

app.use(express.json());
app.use(express.static('public'));
app.get('/', (req, res) => res.redirect('/index.html'));
app.use('/api/categories', require('./routes/categories'));
app.use('/api/books', require('./routes/books'));
app.use('/api/members', require('./routes/members'));
app.use('/api/borrowings', require('./routes/borrowings'));
app.use(require('./middleware/errorHandler')); // must be last

app.listen(3000, () => console.log('Server running on port 3000'));
module.exports= app;