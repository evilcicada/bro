const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const VALID_ROLES = ['nurse', 'doctor', 'surgeon', 'counsellor', 'patient'];

const BiodataSchema = new mongoose.Schema({
  fullName: { type: String, required: true },
  dateOfBirth: { type: Date, required: true },
  gender: { type: String, enum: ['male', 'female', 'other'], required: true },
  phone: { type: String, required: true },
  address: { type: String, required: true },
  emergencyContactName: { type: String, required: true },
  emergencyContactPhone: { type: String, required: true },
  medicalHistory: { type: String, default: '' }
}, { _id: false });

const UserSchema = new mongoose.Schema({
  username: { type: String, unique: true, required: true, lowercase: true, trim: true },
  email: { type: String, unique: true, required: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: VALID_ROLES, default: 'patient' },
  biodata: { type: BiodataSchema, required: true }
}, { timestamps: true });

UserSchema.methods.comparePassword = function comparePassword(plain) {
  return bcrypt.compare(plain, this.passwordHash);
};

UserSchema.statics.hashPassword = async function hashPassword(plain) {
  const saltRounds = 10;
  return bcrypt.hash(plain, saltRounds);
};

module.exports = mongoose.model('User', UserSchema);
module.exports.VALID_ROLES = VALID_ROLES;
