const db = require('../config/db');

exports.getProducts = (req, res) => {
  db.query(
    `SELECT p.product_id, p.product_name, p.category, p.price, p.stock_quantity, p.kilogram, p.kilogram_price
     FROM products p
     ORDER BY p.product_id`,
    (err, products) => {
      if (err) {
        console.error('Error fetching products:', err);
        return res.status(500).json(err);
      }

      if (products.length === 0) {
        return res.json([]);
      }

      // For each product, fetch kilogram options
      let completed = 0;
      const result = [];

      products.forEach((product, index) => {
        db.query(
          `SELECT option_id, product_id, kilogram, kilogram_price
           FROM kilogram_options 
           WHERE product_id = ? 
           ORDER BY kilogram ASC`,
          [product.product_id],
          (err, kilogramOptions) => {
            if (err) {
              console.error('Error fetching kilogram options:', err);
              result[index] = {
                ...product,
                kilogram_options: []
              };
            } else {
              result[index] = {
                ...product,
                kilogram_options: kilogramOptions || []
              };
            }

            completed++;
            if (completed === products.length) {
              res.json(result);
            }
          }
        );
      });
    }
  );
};

exports.getProductWithKilograms = (req, res) => {
  const { product_id } = req.params;

  db.query(
    `SELECT product_id, product_name, category, price, stock_quantity, kilogram, kilogram_price
     FROM products 
     WHERE product_id = ?`,
    [product_id],
    (err, productData) => {
      if (err) {
        console.error('Error fetching product:', err);
        return res.status(500).json(err);
      }

      if (productData.length === 0) {
        return res.status(404).json({ msg: 'Product not found' });
      }

      const product = productData[0];

      db.query(
        `SELECT id, product_id, kilogram, kilogram_price 
         FROM kilogram_options 
         WHERE product_id = ? 
         ORDER BY kilogram ASC`,
        [product_id],
        (err, kilogramOptions) => {
          if (err) {
            console.error('Error fetching kilogram options:', err);
            return res.status(500).json(err);
          }

          res.json({
            ...product,
            kilogram_options: kilogramOptions || []
          });
        }
      );
    }
  );
};

exports.addProduct = (req, res) => {
  const { product_name, category, price, stock_quantity } = req.body;

  db.query(
    'INSERT INTO products (product_name, category, price, stock_quantity) VALUES (?, ?, ?, ?)',
    [product_name, category, price, stock_quantity],
    (err, result) => {
      if (err) {
        console.error('Error adding product:', err);
        return res.status(500).json(err);
      }
      res.json({ msg: 'Product added', product_id: result.insertId });
    }
  );
};

exports.addKilogramOption = (req, res) => {
  const { product_id, kilogram, kilogram_price } = req.body;

  if (!product_id || kilogram === undefined || kilogram_price === undefined) {
    return res.status(400).json({ msg: 'product_id, kilogram, and kilogram_price are required' });
  }

  db.query(
    'INSERT INTO kilogram_options (product_id, kilogram, kilogram_price) VALUES (?, ?, ?)',
    [product_id, parseFloat(kilogram), parseFloat(kilogram_price)],
    (err, result) => {
      if (err) {
        console.error('Error adding kilogram option:', err);
        return res.status(500).json(err);
      }
      res.json({ msg: 'Kilogram option added', id: result.insertId });
    }
  );
};

exports.updateKilogramOption = (req, res) => {
  const { id } = req.params;
  const { kilogram, kilogram_price } = req.body;

  db.query(
    'UPDATE kilogram_options SET kilogram = ?, kilogram_price = ? WHERE id = ?',
    [parseFloat(kilogram), parseFloat(kilogram_price), id],
    (err) => {
      if (err) {
        console.error('Error updating kilogram option:', err);
        return res.status(500).json(err);
      }
      res.json({ msg: 'Kilogram option updated' });
    }
  );
};

exports.deleteKilogramOption = (req, res) => {
  const { id } = req.params;

  db.query(
    'DELETE FROM kilogram_options WHERE id = ?',
    [id],
    (err) => {
      if (err) {
        console.error('Error deleting kilogram option:', err);
        return res.status(500).json(err);
      }
      res.json({ msg: 'Kilogram option deleted' });
    }
  );
};