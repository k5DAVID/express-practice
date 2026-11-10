require('dotenv').config();
const express = require('express');
const pool = require('./db');
const cors = require('cors');

const app = express();
app.use(cors());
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
        if (!title || title.trim() === '') {
            return res.status(400).json({ error: "Title is required"});
        }
        if (typeof amount !== 'number' || amount <= 0){
            return res.status(400).json({ error: 'Amount must be a positive number'});
        }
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

app.delete('/expenses/:id', async (req, res) => {
    try{
        const result = await pool.query(
            'DELETE FROM expenses WHERE id = $1 RETURNING *',
            [req.params.id]
        );
        if (result.rows.length === 0){
            return res.status(404).json({error: 'Expense not found'});
        }
        res.json({ message: 'Deleted' ,expense: result.rows[0]});
    }catch (err){
        console.error(err);
        res.status(500).json({ error: 'server error'});
    }
});

app.put('/expenses/:id', async (req, res) => {
    try{
        const { title, amount } = req.body;
        if (!title || title.trim() === '') {
            return res.status(400).json({ error: 'Title is required'});
        }
        if (typeof amount !== 'number' || amount <= 0){
            return res.status(400).json({ error: 'Amount must be a positive number'})
        }
        const result = await pool.query(
            'UPDATE expenses SET title = $1, amount = $2 WHERE id = $3 RETURNING *',
            [title, amount, req.params.id]            
        );
        if (result.rows.length === 0){
            return res.status(404).json({ error: 'expense not found'})            
        }
        res.json(result.rows[0]);
    }catch (err){
        console.error(err);
        res.status(500).json({ error: 'server error' })
    }
});

app.listen(3000, () => {
    console.log('server is running on http://localhost:3000');
});