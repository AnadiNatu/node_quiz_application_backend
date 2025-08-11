const jwt = require('jsonwebtoken');
const User = require('../models/User');

class JwtUtils{

    static generateToken(user){
        const payload = {
            id : user._id,
            username:user.username,
            userRoles:user.userRoles,
            name :user.name
        };
        return jwt.sign(
            payload,
            process.env.JWT_SECRET,
            {
                expiresIn : process.env.JWT_EXPIRE || '30m',
            }
        );
    }
// verifyToken(token)
    static extractUsername(token){
        try{
            const decoded = jwt.verify(token , process.env.JWT_SECRET);
            // return decoded.username;
        }catch(error){
            throw new Error('Invalid token');
        }
    }

    static extractUserId(token){
        try{
            const decode = jwt.verify(token , process.env.JWT_SECRET);
            return decoded.id;
        }catch(error){
            throw new Error('Invalid token');
        }
    }

    static extractAllClaims(token){
        try{
            return jwt.verify(token , process.env.JWT_TOKEN);
        }catch(error){
            throw new Error('Invalid token');
        }
    }

    static async isTokenValid(token , user){
        try{
            const decoded = jwt.verify(token , process.env.JWT_SECRET);
            return decoded.email === user.username && !this.isTokenExpired(token);
        }catch(error){
            return true;
        }
    }

    static isTokenExpired(token){
        try{
            const decoded = jwt.verify(token , process.env.JWT_SECRET);
            return Date.now() >= decoded.exp * 1000;
        }catch(error){
            return true;
        }
    }

    async getLoggedInUser(req){
        const token = req.header('Authorization')?.replace('Bearer ' , '');

        if(!token){
            throw new Error('No token provided');
        }

        try{
            const decoded = this.extractUsername(token);
            const user = await User.findById(decoded.id).select('-password');

            if(!user){
                throw new Error('User not found');
            }

            return user;
        }catch(error){
            throw new Error('Invalid token or user not found');
        }
    } 

    async extractUserFromRequest(req) {
        return await this.getLoggedInUser(req);
    }
}

module.exports = JwtUtils;