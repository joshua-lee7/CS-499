const mongoose = require('mongoose');
const User = mongoose.model('User');

function sendJSONresponse(res, status, content) {
  res.status(status);
  res.json(content);
}

// POST /api/register
const register = async (req, res) => {
  try {
    const { name, email, password } = req.body || {};

    if (!name || !email || !password) {
      return sendJSONresponse(res, 400, { message: 'All fields required' });
    }

    const user = new User({ name, email });
    user.setPassword(password);

    await user.save();

    const token = user.generateJwt();
    return sendJSONresponse(res, 200, { token });
  } catch (err) {
    // duplicate email, validation, etc.
    return sendJSONresponse(res, 400, err);
  }
};

// POST /api/login
const login = async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (!email || !password) {
      return sendJSONresponse(res, 400, { message: 'All fields required' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() }).exec();
    if (!user || !user.validPassword(password)) {
      return sendJSONresponse(res, 401, { message: 'Invalid credentials' });
    }

    const token = user.generateJwt();
    return sendJSONresponse(res, 200, { token });
  } catch (err) {
    return sendJSONresponse(res, 400, err);
  }
};

module.exports = { register, login };
