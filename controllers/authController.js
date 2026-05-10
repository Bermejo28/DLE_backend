const db = require('../config/db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

// Helper function to get client IP
const getClientIp = (req) => {
  return req.headers['x-forwarded-for']?.split(',')[0].trim() || req.socket.remoteAddress || '';
};

exports.register = async (req, res) => {
  const { name, email, password } = req.body;

  // Validate input
  if (!name || !email || !password) {
    return res.status(400).json({ msg: 'All fields are required' });
  }

  db.query('SELECT email FROM customers WHERE email = ?', [email], async (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    if (result.length > 0) return res.status(400).json({ msg: 'Email already registered' });

    try {
      const hashed = await bcrypt.hash(password, 10);

      db.query(
        'INSERT INTO customers (name, email, password) VALUES (?, ?, ?)',
        [name, email, hashed],
        (err, result) => {
          if (err) return res.status(500).json({ error: err.message });

          const customer_id = result.insertId;
          const token = jwt.sign({ id: customer_id }, process.env.JWT_SECRET);
          
          res.status(201).json({
            msg: 'Registered successfully',
            token,
            customer_id
          });
        }
      );
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });
};

exports.login = (req, res) => {
  const { email, password } = req.body;

  // Validate input
  if (!email || !password) {
    return res.status(400).json({ msg: 'Email and password are required' });
  }

  db.query('SELECT * FROM customers WHERE email = ?', [email], async (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    if (result.length === 0) return res.status(400).json({ msg: 'User not found' });

    const user = result[0];
    const match = await bcrypt.compare(password, user.password);

    if (!match) return res.status(400).json({ msg: 'Wrong password' });

    const token = jwt.sign({ id: user.customer_id }, process.env.JWT_SECRET);
    res.json({
      msg: 'Login successful',
      token,
      customer_id: user.customer_id
    });
  });
};