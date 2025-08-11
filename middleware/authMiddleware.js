const JwtUtils = require('../utils/jwt');
const User = require('../models/User');

const authenticate = async(req , res , next) => {
    try{
        const authHeader = req.header('Authorization');

        if(!authHeader || !authHeader.startsWith('Bearer ')){
            return res.status(401).json({message : 'Access denied . No token provided.'});
        }

        const token = authHeader.substring(7);

        const email = JwtUtils.extractUsername(token);

        if(!email){
            return res.status(401).json({message : 'Invalid token. '});
        }

        const isValid = await JwtUtils.isTokenValid(token , user);
        if(!isValid){
            return res.status(401).json({message : 'Token is not valid.' });
        }

        req.user = {
            id : user._id,
            username : user.username,
            name : user.name,
            password : user.password,
            userRoles : user.userRoles,
            age : user.age
        };

        next();
    }catch(error){
        console.error('Auth middleware error:' , error);
        return res.status(401).json({message : 'Token verification failed'});
    };
};
    const optionalAuth = async (req , res , next) => {
        try{
            const authHeader = req.hheader('Authorization');

            if(authHeader && authHeader.startsWith('Bearer ')){
                const token = authHeader.substring(7);
                const email = JwtUtils.extractUsername(token);

                if(email){
                    const user = await User.findOne({email});
                    if(user && await JwtUtils.isTokenValid(token , user)){
                        req.user = {
                            id : user._id,
                            username : user.username,
                            name : user.name,
                            password : user.password,
                            userRoles : user.userRoles,
                            age : user.age
                        };
                    }
                }
            }
            next();
        }catch(error){
            next();
        }
    };


module.exports = {
    authenticate,
    optionalAuth
};
