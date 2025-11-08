const db = require('../db');

exports.createReservation = async (req, res) => {
  try {
    const { reservationDate, guests, notes } = req.body;
    const result = await db.query(
      'INSERT INTO reservations (user_id, reservation_date, guests, notes) VALUES ($1, $2, $3, $4) RETURNING *',
      [req.user.user_id, reservationDate, guests, notes]
    );
    res.status(201).json({ success: true, message: 'Reservation created', data: result.rows[0] });
  } catch (error) {
    console.error('Create reservation error:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

exports.getMyReservations = async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM reservations WHERE user_id = $1 ORDER BY reservation_date DESC', [req.user.user_id]);
    res.json({ success: true, count: result.rows.length, data: result.rows });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

exports.getAllReservations = async (req, res) => {
  try {
    console.log('📋 getAllReservations called by user:', req.user?.email, 'role:', req.user?.role);
    const result = await db.query(
      `SELECT r.*,
       (u.first_name || ' ' || u.last_name) as user_name,
       u.email as user_email,
       u.phone_number as user_phone
       FROM reservations r
       LEFT JOIN users u ON r.user_id = u.user_id
       ORDER BY r.reservation_date DESC`
    );
    console.log('✅ Found', result.rows.length, 'reservations');
    res.json({ success: true, count: result.rows.length, data: result.rows });
  } catch (error) {
    console.error('❌ Get all reservations error:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

exports.getReservation = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query('SELECT * FROM reservations WHERE reservation_id = $1', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Reservation not found' });
    }
    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

exports.updateReservationStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    await db.query('UPDATE reservations SET status = $1 WHERE reservation_id = $2', [status, id]);
    res.json({ success: true, message: 'Reservation status updated' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

exports.cancelReservation = async (req, res) => {
  try {
    const { id } = req.params;
    await db.query('DELETE FROM reservations WHERE reservation_id = $1 AND user_id = $2', [id, req.user.user_id]);
    res.json({ success: true, message: 'Reservation cancelled' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};