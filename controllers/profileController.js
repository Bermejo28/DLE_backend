const db = require('../config/db');

exports.getProfileInfo = (req, res) => {
  const customer_id = req.user.id;

  console.log('Getting profile info for customer:', customer_id);

  db.query(
    'SELECT customer_id, name, email, phone, address FROM customers WHERE customer_id = ?',
    [customer_id],
    (err, result) => {
      if (err) {
        console.error('SQL ERROR:', err);
        return res.status(500).json(err);
      }

      if (result.length === 0) {
        return res.status(404).json({ msg: 'Customer not found' });
      }

      const customer = result[0];
      res.json({
        name: customer.name || '',
        email: customer.email || '',
        phone: customer.phone || '',
        address: customer.address || ''
      });
    }
  );
};

exports.updateProfileInfo = (req, res) => {
  const customer_id = req.user.id;
  const { name, email, phone, address } = req.body;

  if (!name || !email || !phone) {
    return res.status(400).json({ msg: 'Name, email, and phone are required' });
  }

  console.log('Updating profile for customer:', customer_id);

  db.query(
    'UPDATE customers SET name = ?, email = ?, phone = ?, address = ? WHERE customer_id = ?',
    [name, email, phone, address || null, customer_id],
    (err, result) => {
      if (err) {
        console.error('SQL ERROR:', err);
        return res.status(500).json(err);
      }

      console.log('Profile updated successfully');
      res.json({ msg: 'Profile updated successfully' });
    }
  );
};

exports.getOrderStats = (req, res) => {
  const customer_id = req.user.id;

  console.log('Getting order stats for customer:', customer_id);

  db.query(
    `SELECT 
        COUNT(CASE WHEN status IN ('Completed', 'Delivered') THEN 1 END) as allOrders,
        COUNT(CASE WHEN status = 'Pending' THEN 1 END) as pending,
        COUNT(CASE WHEN status = 'Completed' THEN 1 END) as outForDelivery,
        COUNT(CASE WHEN status = 'Delivered' THEN 1 END) as delivered
     FROM orders
     WHERE customer_id = ?`,
    [customer_id],
    (err, result) => {
      if (err) {
        console.error('SQL ERROR:', err);
        return res.status(500).json(err);
      }

      const stats = result[0] || {};
      res.json({
        allOrders: stats.allOrders || 0,
        pending: stats.pending || 0,
        outForDelivery: stats.outForDelivery || 0,
        delivered: stats.delivered || 0
      });
    }
  );
};