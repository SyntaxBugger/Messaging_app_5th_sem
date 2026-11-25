const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: [true, 'Username is required'],
      unique: true,
      trim: true,
      lowercase: true,
      minlength: [3, 'Username must be at least 3 characters'],
      maxlength: [20, 'Username cannot exceed 20 characters']
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email address']
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters']
    },
    displayName: {
      type: String,
      trim: true
    },
    interests: {
      type: [String],
      default: ['Gaming', 'Technology', 'Music']
    },
    avatarInitials: {
      type: String,
      default: 'PS'
    },
    avatarColor: {
      type: String,
      default: '#7566F5'
    }
  },
  {
    timestamps: true
  }
);

// Hash password before saving if modified
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    return next();
  }
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (err) {
    next(err);
  }
});

// Helper method to compare password
userSchema.methods.comparePassword = async function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

// Format user object for JSON responses
userSchema.methods.toClientJSON = function () {
  return {
    id: this._id.toString(),
    username: this.username,
    email: this.email,
    displayName: this.displayName || this.username,
    interests: this.interests || [],
    avatarInitials: this.avatarInitials || 'PS',
    avatarColor: this.avatarColor || '#7566F5'
  };
};

module.exports = mongoose.model('User', userSchema);
