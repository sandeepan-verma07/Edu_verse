const jwt = require('jsonwebtoken');

module.exports = function(req, res, next) {
    // Get token from header
    const token = req.header('Authorization');

    // Check if no token
    if (!token || !token.startsWith('Bearer ')) {
        return res.status(401).json({ message: 'No token, authorization denied' });
    }

    try {
        // Extract token (remove 'Bearer ' prefix)
        const actualToken = token.split(' ')[1];
        
        // Verify token
        const decoded = jwt.verify(actualToken, process.env.JWT_SECRET || 'your_super_secret_jwt_key');
        
        // Add user from payload
        req.user = decoded.user;
        next();
    } catch (err) {
        res.status(401).json({ message: 'Token is not valid' });
    }
};
