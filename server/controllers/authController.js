const jwt = require('jsonwebtoken');
const User = require('../models/User');

const JWT_SECRET = process.env.JWT_SECRET || 'hackathon_secret';

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password required' });
    }

    // Since this is a hackathon project, we will mock simple access and auto-provision the user
    // if they don't exist yet, instead of making a complex registration flow.
    let user = await User.findOne({ email });
    if (!user) {
      user = await User.create({ email, name: email.split('@')[0], password: password, role: 'staff' });
    } else {
      // In a real app we'd bcrypt compare. For hackathon MVP we'll just check if it matches
      if (user.password !== password) {
         return res.status(401).json({ message: 'Invalid credentials' });
      }
    }

    const token = jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, { expiresIn: '1d' });
    
    res.json({ token, user: { id: user._id, email: user.email, name: user.name } });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
