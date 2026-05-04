const db = require('../config/db');

exports.addToCart = (req, res) => {
  console.log('BODY:', req.body);

  const { session_id, product_id } = req.body;

  if (!session_id || !product_id) {
    return res.status(400).json({ msg: 'Missing data' });
  }

  db.query(
    'INSERT INTO orders (session_id, total_amount, status) VALUES (?, 0, "Pending")',
    [session_id],
    (err, result) => {
      if (err) {
        console.error('SQL ERROR:', err);
        return res.status(500).json(err);
      }

      console.log('INSERT SUCCESS');
      res.json({ msg: 'Inserted', orderId: result.insertId });
    }
  );
};

exports.createOrder = (req, res) => {
  const { session_id, total_amount } = req.body;

  db.query(
    'INSERT INTO orders (session_id, total_amount, status) VALUES (?, ?, "Pending")',
    [session_id, total_amount],
    (err, result) => {
      if (err) return res.status(500).json(err);
      res.json({ msg: 'Order created', order_id: result.insertId });
    }
  );
};

exports.getOrders = (req, res) => {
  const { session_id } = req.query;

  db.query(
    'SELECT * FROM orders WHERE session_id=?',
    [session_id],
    (err, orders) => {
      if (err) return res.status(500).json(err);
      res.json(orders);
    }
  );
};