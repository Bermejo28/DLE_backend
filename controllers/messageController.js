const db = require('../config/db');

exports.sendMessage = (req, res) => {
  const { customer_id, admin_id, message_text } = req.body;

  db.query(
    'INSERT INTO messages (customer_id, admin_id, message_text) VALUES (?, ?, ?)',
    [customer_id, admin_id, message_text],
    (err) => {
      if (err) return res.status(500).json(err);
      res.json({ msg: 'Message sent' });
    }
  );
};
