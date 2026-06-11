/// token based authentication
const jwt = require('jsonwebtoken');

// create a middleware
const jwtAuthMiddleware = (req, res, next) =>{

    // First check request headers has authorization or not
    const authorization = req.headers.authorization
    if(!authorization){
        return res.status(401).json({error : "Token not found"});
    }

    // Extract the jwt token from the request header
    const token = req.headers.authorization.split(' ')[1];  // split the bearer from index 0
    
    if(!token) {
        return res.status(401).json({error : 'Unauthorized'})
    }

    try{
        // verify the JWT token, if the token is valid than return payload
        const decoded = jwt.verify(token, process.env.JWT_SECRET);    

        // Attach user information to the request object
        req.user = decoded;
        next();

    }catch(err){
        console.log(err);
        res.status(401).json({error : 'Invalid token'});
    }
}

// Function to generate JWT token
const generateToken = (payload) => {
    return jwt.sign(payload, process.env.JWT_SECRET); // this will not be expred anytime
}

// module.exports = jwtAuthMiddleware, generateToken;
module.exports = {
    jwtAuthMiddleware,
    generateToken
};