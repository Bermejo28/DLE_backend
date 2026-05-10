const db = require('../config/db');

exports.saveDeliveryAndPayment = (req, res) => {
  const {
    user_id,
    name,
    cellNumber,
    address,
    paymentMethod,
    deliveryDate,
    deliveryTime
  } = req.body;

  console.log('Incoming delivery data:', req.body);

  // ✅ Validation
  if (!name || !cellNumber || !address || !paymentMethod || !deliveryDate || !deliveryTime) {
    return res.status(400).json({
      msg: 'All fields are required.',
      received: req.body
    });
  }

  // Validate email format for cell number (optional, can be phone)
  if (!cellNumber || cellNumber.trim() === '') {
    return res.status(400).json({
      msg: 'Valid cell number is required.'
    });
  }

  const query = `
    INSERT INTO deliveries 
    (customer_id, name, cell_number, address, payment_method, delivery_date, delivery_time, created_at) 
    VALUES (?, ?, ?, ?, ?, ?, ?, NOW())
  `;

  const values = [
    user_id || null,
    name.trim(),
    cellNumber.trim(),
    address.trim(),
    paymentMethod.trim(),
    deliveryDate,
    deliveryTime
  ];

  db.query(query, values, (err, result) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({
        msg: 'Database error. Failed to save delivery information.',
        error: err.message
      });
    }

    console.log('Delivery saved successfully with ID:', result.insertId);

    return res.status(200).json({
      msg: 'Delivery and payment details saved successfully!',
      delivery_id: result.insertId,
      timestamp: new Date().toISOString()
    });
  });
};

// Optional: Get delivery by ID
exports.getDeliveryById = (req, res) => {
  const { id } = req.params;

  if (!id) {
    return res.status(400).json({ msg: 'Delivery ID is required.' });
  }

  const query = `SELECT * FROM deliveries WHERE id = ?`;

  db.query(query, [id], (err, result) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({ msg: 'Database error.' });
    }

    if (result.length === 0) {
      return res.status(404).json({ msg: 'Delivery not found.' });
    }

    return res.status(200).json(result[0]);
  });
};

// Optional: Get all deliveries for a user
exports.getUserDeliveries = (req, res) => {
  const { user_id } = req.params;

  if (!user_id) {
    return res.status(400).json({ msg: 'User ID is required.' });
  }

  const query = `SELECT * FROM deliveries WHERE customer_id = ? ORDER BY created_at DESC`;

  db.query(query, [user_id], (err, result) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({ msg: 'Database error.' });
    }

    return res.status(200).json(result);
  });
};