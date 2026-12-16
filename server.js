require('dotenv').config();
const express = require('express');
const pool = require('./db');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const app = express();
const allowedOrigins = [
    'https://expense-client-umber.vercel.app',
    'http://localhost:5173',
];

app.use(cors({ origin: allowedOrigins }));
app.use(express.json());

function auth(req, res, next) {
    const header = req.headers.authorization;
    if (!header) {
        return res.status(401).json({ error: 'Token required'});
    }
    const token = header.split(' ')[1];
    try{
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.userId = decoded.id;
        next();
    } catch (err) {
        return res.status(401).json({ error: 'Invalid or expired token'});
    }
}

app.get('/',(req, res) => {
    res.send('Hello from my first server!');
});

app.get('/expenses', auth, async (req, res) => {
    try {
        const { month } = req.query;
        if (month && !/^\d{4}-\d{2}$/.test(month)) {
            return res.status(400).json({ error:'Month must be YYYY-MM'})
        }
        const result = await pool.query(
            "SELECT * FROM expenses WHERE user_id = $1 AND ($2::text is NULL OR to_char(expense_date, 'YYYY-MM') =$2::text) ORDER BY id",
        [req.userId, month || null]
    );
        res.json(result.rows);
    } catch (err) {
        console.log(err.message);
        res.status(500).json({ error: 'Server error'})
    }
});

app.get('/expenses/:id', auth, async (req, res) => {
    try{
        const result = await pool.query(
            'SELECT * FROM expenses WHERE id = $1 AND user_id = $2',
            [req.params.id, req.userId]
        );
        if (result.rows.length === 0){
            return res.status(404).json({ error: 'Expense not found'})
        }
        res.json(result.rows[0]);
    }catch (err){
        console.log(err.message);
        res.status(500).json({ error: 'Server error'});
    }
});

app.post('/expenses', auth, async (req, res) => {
    try{
        const { title, amount, expense_date } = req.body;
        if (!title || title.trim() === '') {
            return res.status(400).json({ error: "Title is required"});
        }
        if (typeof amount !== 'number' || amount <= 0){
            return res.status(400).json({ error: 'Amount must be a positive number'});
        }
        if (expense_date && !/^\d{4}-\d{2}-\d{2}$/.test(expense_date)) {
            return res.status(400).json({ error: 'Date must be YYYY-MM-DD' });
        }
        const result = await pool.query(
            'INSERT INTO expenses (title, amount, user_id, expense_date) VALUES ($1, $2, $3, COALESCE($4, CURRENT_DATE)) RETURNING *',
            [title, amount, req.userId, expense_date || null]
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.log(err.message);
        res.status(500).json({ error: 'Server error'});
    }
});

app.delete('/expenses/:id', auth, async (req, res) => {
    try{
        const result = await pool.query(
            'DELETE FROM expenses WHERE id = $1 AND user_id = $2 RETURNING *',
            [req.params.id, req.userId]
        );
        if (result.rows.length === 0){
            return res.status(404).json({error: 'Expense not found'});
        }
        res.json({ message: 'Deleted' ,expense: result.rows[0] });
    }catch (err){
        console.error(err);
        res.status(500).json({ error: 'Server error'});
    }
});

app.put('/expenses/:id', auth, async (req, res) => {
    try{
        const { title, amount } = req.body;
        if (!title || title.trim() === '') {
            return res.status(400).json({ error: 'Title is required'});
        }
        if (typeof amount !== 'number' || amount <= 0){
            return res.status(400).json({ error: 'Amount must be a positive number'})
        }
        const result = await pool.query(
            'UPDATE expenses SET title = $1, amount = $2 WHERE id = $3 AND user_id = $4 RETURNING *',
            [title, amount, req.params.id, req.userId]            
        );
        if (result.rows.length === 0){
            return res.status(404).json({ error: 'Expense not found'})            
        }
        res.json(result.rows[0]);
    }catch (err){
        console.error(err);
        res.status(500).json({ error: 'Server error' })
    }
});

app.post('/signup', async (req, res) => {
    try{
        const { email, password } = req.body;
        if (!email || email.trim() === '') {
            return res.status(400).json({ error: 'Email is required'});
        }
    if (!password || password.length < 8 || !/[A-Z]/.test(password) || !/[0-9]/.test(password)) {
        return res.status(400).json({ error: 'password must be at least 8 characters and include a capital letter and a number' });
    }
    const hash = await bcrypt.hash(password, 10);
    const result = await pool.query(
        'INSERT INTO users (email, password_hash) VALUES ($1, $2) RETURNING id, email',
        [email.trim(), hash]
    );
    res.status(201).json(result.rows[0]);
    } catch (err) {
        if (err.code === '23505'){
            return res.status(409).json({ error: 'Email already registered'});
        }
        console.log(err.message);
        res.status(500).json({ error: 'Server error'});
    } 
});

app.post('/login', async (req, res) => {
    try{
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ error: "Email and password are required" })
        }
        const result = await pool.query(
            'SELECT * FROM users WHERE email = $1',
            [email.trim()]
        );
        const user = result.rows[0];
        if (!user) {
            return res.status(401).json({ error: 'Invalid email or password'});
        }
        const match = await bcrypt.compare(password, user.password_hash);
        if (!match) {
            return res.status(401).json({ error: 'Invalid email or password' });
        }
        const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: '1h' });
res.json({ token });

    } catch (err) {
        console.log(err.message);
        res.status(500).json({ error: 'Server error'});
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log('server is running on port' + PORT);
});