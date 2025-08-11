const User = require('../models/User');

const userRepository = {
  // Equivalent to findByUsername() in Spring
  async findByUsername(username) {
    try {
      return await User.findOne({ 
        username: username.toLowerCase() 
      });
    } catch (error) {
      throw new Error(`Error finding user by username: ${error.message}`);
    }
  },

  // Equivalent to findByName() in Spring
  async findByName(name) {
    try {
      return await User.findOne({
        name: { $regex: name, $options: 'i' } // Case-insensitive partial match
      });
    } catch (error) {
      throw new Error(`Error finding user by name: ${error.message}`);
    }
  },

  // Equivalent to findAdminsByRoleAndUsername() in Spring
  async findAdminsByRoleAndUsername(userRole, username) {
    try {
      return await User.findOne({
        userRoles: userRole,
        username: username.toLowerCase()
      });
    } catch (error) {
      throw new Error(`Error finding admin by role and username: ${error.message}`);
    }
  },

  // Additional helper methods
  async findById(id) {
    return await User.findById(id);
  },

  async create(userData) {
    const user = new User(userData);
    return await user.save();
  },

  async updateById(id, updateData) {
    return await User.findByIdAndUpdate(id, updateData, { new: true });
  },

  async deleteById(id) {
    return await User.findByIdAndDelete(id);
  }
};

module.exports = userRepository;