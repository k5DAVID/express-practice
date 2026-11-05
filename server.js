require('dotenv').config();
const express = require('express');
const pool = require('./db');

const app = express();
app.use(express.json());

app.get('/',(req, res) => {
    res.send('Hello from my first server!');
});

app.get('/expenses', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM expenses ORDER BY id');
        res.json(result.rows);
    } catch (err) {
        console.log(err.message);
        res.status(500).json({ message: 'server error'})
    }
});

app.get('/expenses/:id', async (req, res) => {
    try{
        const result = await pool.query(
            'SELECT * FROM expenses WHERE id = $1'
            [req.params.id]
        );
        if (result.rows.length === 0){
            return res.status(404).json({ message: 'Expense not found'})
        }
        res.json(result.rows[0]);
    }catch (err){
        console.log(err.message);
        res.status(500).json({ message: 'server error'});
    }
});

app.post('/expenses', async (req, res) => {
    try{
        const { title, amount } = req.body;
        const result = await pool.query(
            'INSERT INTO expenses (title, amount) VALUES ($1, $2) RETURNING *',
            [title, amount]
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.log(err.message);
        res.status(500).json({ message: 'server error'});
    }
});

app.listen(3000, () => {
    console.log('server is running on http://localhost:3000');
});