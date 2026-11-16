const express = require('express');
const app = express();
app.get('/ping', (req, res) => {
    res.json({ message: 'pong' });
});
app.listen(4000, () => console.log('Server running'));