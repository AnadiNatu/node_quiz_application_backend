const User = require('../models/User');

const getCurrentUser = async (req) => {
    try{
        if(!req.user || !req.user.id){
            return null;
        }

        const user = await User.findById(req.user.id);
        return user;
    }catch(error){
        console.error('Error getting current user:' , error);
        return null;
    }
};

const getCurrentUsername = (req) => {
    return req.user ? req.user.username : null;
};

const hasRole = (req, role) => {
    return req.user && req.user.userRoles === role;
};

const isAdmin = (req) => {
    return hasRole(req ,'ADMIN');
};

const isParticipant = (req) => {
    return hasRole(req , 'PARTICIPANT');
};

const isCreator = (req) => {
    return hasRole(req , 'CREATOR');
};

module.exports = {
    getCurrentUser,
    getCurrentUsername,
    hasRole,
    isAdmin,
    isParticipant,
    isCreator
};