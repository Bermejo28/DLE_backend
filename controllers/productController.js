const db = require('../config/db');

exports.getProducts = (req, res) => {
  db.query('SELECT * FROM products', (err, data) => {
    if (err) return res.status(500).json(err);
    res.json(data);
  });
};

exports.addProduct = (req, res) => {
  const { product_name, category, price, stock_quantity } = req.body;

  db.query(
    'INSERT INTO products (product_name, category, price, stock_quantity) VALUES (?, ?, ?, ?)',
    [product_name, category, price, stock_quantity],
    (err) => {
      if (err) return res.status(500).json(err);
      res.json({ msg: 'Product added' });
    }
  );
};
