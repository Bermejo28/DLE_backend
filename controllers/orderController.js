const db = require('../config/db');

exports.addToCart = (req, res) => {
  console.log('BODY:', req.body);

  const { customer_id, product_id, kilogram, price } = req.body;

  if (!customer_id || !product_id || !kilogram || !price) {
    return res.status(400).json({ msg: 'Missing required data' });
  }

  db.query(
    'SELECT order_id FROM orders WHERE customer_id = ? AND status = "Pending" LIMIT 1',
    [customer_id],
    (err, orders) => {
      if (err) {
        console.error('SQL ERROR:', err);
        return res.status(500).json(err);
      }

      let order_id;

      if (orders.length > 0) {
        order_id = orders[0].order_id;
        console.log('USING EXISTING ORDER:', order_id);
        insertOrderDetail(order_id);
      } else {
        console.log('CREATING NEW ORDER FOR CUSTOMER:', customer_id);
        db.query(
          'INSERT INTO orders (customer_id, total_amount, status) VALUES (?, 0, "Pending")',
          [customer_id],
          (err, result) => {
            if (err) {
              console.error('SQL ERROR:', err);
              return res.status(500).json(err);
            }
            order_id = result.insertId;
            console.log('NEW ORDER CREATED:', order_id);
            insertOrderDetail(order_id);
          }
        );
      }

      function insertOrderDetail(order_id) {
        db.query(
          'SELECT order_detail_id, quantity FROM order_details WHERE order_id = ? AND product_id = ? AND kilogram = ?',
          [order_id, product_id, kilogram],
          (err, results) => {
            if (err) {
              console.error('SQL ERROR:', err);
              return res.status(500).json(err);
            }

            if (results.length > 0) {
              db.query(
                'UPDATE order_details SET quantity = quantity + 1 WHERE order_id = ? AND product_id = ? AND kilogram = ?',
                [order_id, product_id, kilogram],
                (err) => {
                  if (err) {
                    console.error('SQL ERROR:', err);
                    return res.status(500).json(err);
                  }
                  console.log('QUANTITY UPDATED');
                  res.json({ msg: 'Updated quantity in cart', orderId: order_id });
                }
              );
            } else {
              db.query(
                'INSERT INTO order_details (order_id, product_id, kilogram, quantity, price) VALUES (?, ?, ?, 1, ?)',
                [order_id, product_id, kilogram, price],
                (err) => {
                  if (err) {
                    console.error('SQL ERROR:', err);
                    return res.status(500).json(err);
                  }
                  console.log('INSERT SUCCESS');
                  res.json({ msg: 'Added to cart', orderId: order_id });
                }
              );
            }
          }
        );
      }
    }
  );
};

exports.getCartItems = (req, res) => {
  const { customer_id } = req.query;

  if (!customer_id) {
    console.log('Missing customer_id');
    return res.status(400).json({ msg: 'Missing customer_id' });
  }

  console.log('GETTING CART ITEMS FOR CUSTOMER:', customer_id);

  db.query(
    `SELECT 
        od.order_detail_id,
        od.order_id,
        od.product_id,
        od.quantity,
        od.kilogram,
        od.price,
        p.product_name
     FROM order_details od
     JOIN orders o ON od.order_id = o.order_id
     JOIN products p ON od.product_id = p.product_id
     WHERE o.customer_id = ? AND o.status = 'Pending'`,
    [customer_id],
    (err, items) => {
      if (err) {
        console.error('SQL ERROR:', err);
        return res.status(500).json(err);
      }

      console.log('CART ITEMS RESULT:', items);
      res.json(items || []);
    }
  );
};

exports.removeFromCart = (req, res) => {
  const { order_detail_id } = req.params;

  console.log('REMOVING ORDER DETAIL:', order_detail_id);

  db.query(
    'DELETE FROM order_details WHERE order_detail_id = ?',
    [order_detail_id],
    (err, result) => {
      if (err) {
        console.error('SQL ERROR:', err);
        return res.status(500).json(err);
      }

      console.log('ITEM REMOVED');
      res.json({ msg: 'Item removed from cart' });
    }
  );
};

exports.updateCartQuantity = (req, res) => {
  const { order_detail_id } = req.params;
  const { quantity } = req.body;

  console.log('UPDATING QUANTITY - Order Detail:', order_detail_id, 'Quantity:', quantity);

  if (!quantity || quantity < 1) {
    return res.status(400).json({ msg: 'Invalid quantity' });
  }

  db.query(
    'UPDATE order_details SET quantity = ? WHERE order_detail_id = ?',
    [quantity, order_detail_id],
    (err, result) => {
      if (err) {
        console.error('SQL ERROR:', err);
        return res.status(500).json(err);
      }

      console.log('QUANTITY UPDATED');
      res.json({ msg: 'Quantity updated' });
    }
  );
};

exports.getCartCount = (req, res) => {
  const customer_id = req.user.id;

  db.query(
    `SELECT COUNT(*) as count 
     FROM order_details od
     JOIN orders o ON od.order_id = o.order_id
     WHERE o.customer_id = ? AND o.status = 'Pending'`,
    [customer_id],
    (err, result) => {
      if (err) {
        console.error('SQL ERROR:', err);
        return res.status(500).json(err);
      }

      const count = result[0].count || 0;
      console.log('CART COUNT FOR CUSTOMER', customer_id, ':', count);
      res.json({ count });
    }
  );
};

exports.getOrderCount = (req, res) => {
  const customer_id = req.user.id;

  db.query(
    `SELECT COUNT(*) as count 
     FROM orders
     WHERE customer_id = ? AND status IN ('Completed', 'Delivered')`,
    [customer_id],
    (err, result) => {
      if (err) {
        console.error('SQL ERROR:', err);
        return res.status(500).json(err);
      }

      const count = result[0].count || 0;
      console.log('ORDER COUNT FOR CUSTOMER', customer_id, ':', count);
      res.json({ count });
    }
  );
};

exports.placeOrder = (req, res) => {
  const customer_id = req.user.id;
  const {
    name,
    cellNumber,
    address,
    paymentMethod,
    deliveryDate,
    deliveryTime,
    total_amount,
    delivery_fee
  } = req.body;

  console.log('Placing order with data:', req.body);

  if (!customer_id || !name || !cellNumber || !address || !paymentMethod || !deliveryDate || !deliveryTime || !total_amount) {
    return res.status(400).json({ msg: 'Missing required fields' });
  }

  // Update the pending order with delivery info
  db.query(
    `UPDATE orders 
     SET status = 'Completed', 
         total_amount = ?,
         name = ?,
         cell_number = ?,
         address = ?,
         payment_method = ?,
         delivery_date = ?,
         delivery_time = ?,
         delivery_fee = ?,
         order_date = NOW()
     WHERE customer_id = ? AND status = 'Pending'`,
    [
      total_amount,
      name,
      cellNumber,
      address,
      paymentMethod,
      deliveryDate,
      deliveryTime,
      delivery_fee || 50,
      customer_id
    ],
    (err, result) => {
      if (err) {
        console.error('SQL ERROR:', err);
        return res.status(500).json(err);
      }

      if (result.affectedRows === 0) {
        return res.status(400).json({ msg: 'No pending order found' });
      }

      // SAVE TO DELIVERIES TABLE FOR AUTO-FILL NEXT TIME
      const deliveryQuery = `
        INSERT INTO deliveries 
        (customer_id, name, cell_number, address, payment_method, delivery_date, delivery_time, created_at) 
        VALUES (?, ?, ?, ?, ?, ?, ?, NOW())
      `;

      db.query(
        deliveryQuery,
        [customer_id, name, cellNumber, address, paymentMethod, deliveryDate, deliveryTime],
        (err, deliveryResult) => {
          if (err) {
            console.error('Delivery save error:', err);
          }

          console.log('Order placed successfully and delivery saved');
          res.json({ msg: 'Order placed successfully', affectedRows: result.affectedRows });
        }
      );
    }
  );
};
exports.getOrders = (req, res) => {
  const customer_id = req.user.id;

  console.log('Getting orders for customer:', customer_id);

  db.query(
    `SELECT 
        o.order_id,
        o.order_date,
        o.total_amount,
        o.status,
        o.name,
        o.cell_number,
        o.address,
        o.payment_method,
        o.delivery_date,
        o.delivery_time,
        o.delivery_fee,
        COUNT(od.order_detail_id) as item_count
     FROM orders o
     LEFT JOIN order_details od ON o.order_id = od.order_id
     WHERE o.customer_id = ? AND o.status IN ('Pending', 'Completed', 'Delivered')
     GROUP BY o.order_id
     ORDER BY o.order_date DESC`,
    [customer_id],
    (err, orders) => {
      if (err) {
        console.error('SQL ERROR:', err);
        return res.status(500).json(err);
      }

      console.log('ORDERS RESULT:', orders);
      res.json(orders);
    }
  );
};

exports.getOrderDetails = (req, res) => {
  const { order_id } = req.params;
  const customer_id = req.user.id;

  db.query(
    `SELECT 
        od.order_detail_id,
        od.product_id,
        od.quantity,
        od.kilogram,
        od.price,
        p.product_name
     FROM order_details od
     JOIN orders o ON od.order_id = o.order_id
     JOIN products p ON od.product_id = p.product_id
     WHERE o.order_id = ? AND o.customer_id = ?`,
    [order_id, customer_id],
    (err, items) => {
      if (err) {
        console.error('SQL ERROR:', err);
        return res.status(500).json(err);
      }

      res.json(items);
    }
  );
};