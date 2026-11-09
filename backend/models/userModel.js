const db = require('../config/db');

const userModel = {
  findById: async (id) => {
    const rows = await db.query(
      'SELECT id, name, email, imageUrl, role, createdAt, updatedAt FROM users WHERE id = ?',
      [id]
    );
    return rows[0] || null;
  },

  findByEmail: async (email) => {
    const rows = await db.query(
      'SELECT id, name, email, imageUrl, password, role, createdAt, updatedAt FROM users WHERE email = ?',
      [email]
    );
    return rows[0] || null;
  },

  findAll: async () => {
    return db.query('SELECT id, name, email, imageUrl, role FROM users ORDER BY name ASC');
  },

  create: async ({ id, name, email, imageUrl, password, role = 'MEMBER' }) => {
    await db.query(
      'INSERT INTO users (id, name, email, imageUrl, password, role) VALUES (?, ?, ?, ?, ?, ?)',
      [id, name, email, imageUrl, password, role]
    );
    return userModel.findById(id);
  },

  updateProfile: async (id, { name, imageUrl, password }) => {
    const updates = ['name = ?', 'imageUrl = ?'];
    const params = [name, imageUrl || null];

    if (password) {
      updates.push('password = ?');
      params.push(password);
    }

    params.push(id);
    await db.query(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`, params);
    return userModel.findById(id);
  },

  updateRole: async (id, role) => {
    await db.query('UPDATE users SET role = ? WHERE id = ?', [role, id]);
    return userModel.findById(id);
  }
};

module.exports = userModel;

