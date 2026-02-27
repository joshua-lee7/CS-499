const mongoose = require('mongoose');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  hash: String,
  salt: String
});

// set password -> creates salt + hash
userSchema.methods.setPassword = function setPassword(password) {
  this.salt = crypto.randomBytes(16).toString('hex');
  this.hash = crypto
    .pbkdf2Sync(password, this.salt, 10000, 64, 'sha512')
    .toString('hex');
};

// validate password -> compares computed hash
userSchema.methods.validPassword = function validPassword(password) {
  const hashCheck = crypto
    .pbkdf2Sync(password, this.salt, 10000, 64, 'sha512')
    .toString('hex');
  return this.hash === hashCheck;
};

// generate JWT token (1 hour default; tweak if guide says otherwise)
userSchema.methods.generateJwt = function generateJwt() {
  const expiry = new Date();
  expiry.setHours(expiry.getHours() + 1);

  // IMPORTANT: the secret must match your auth middleware secret
  return jwt.sign(
    {
      _id: this._id,
      email: this.email,
      name: this.name,
      exp: Math.floor(expiry.getTime() / 1000)
    },
    process.env.JWT_SECRET || 'MY_DEV_SECRET_CHANGE_ME'
  );
};

mongoose.model('User', userSchema);
