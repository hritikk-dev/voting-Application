const express = require('express');
const router = express.Router();
const User = require('./../models/user');
const { jwtAuthMiddleware, generateToken } = require('../jwt');
const bcrypt = require('bcrypt');

router.post('/signup', async (req, res) => {
    try {
        const data = req.body; // assuming the request body contains the person data

        // Agar naya user admin banana chahta hai
        if (data.role === 'admin') {

            const existingAdmin = await User.findOne({ role: 'admin' });

            if (existingAdmin) {
                return res.status(400).json({
                    error: 'Admin already exists'
                });
            }
        }
        
        // create a new User document using the Mongoose model method 1
        const newUser = new User(data);

        const response = await newUser.save();
        console.log('data saved');

        // use for token 
        const payload = {
            id: newUser.id
        }

        // generate token
        const token = await generateToken(payload);
        console.log("Token is : ", token);
        console.log(JSON.stringify(payload))

        res.status(200).json({ response: response, token: token });
    }
    catch (err) {
        console.log(err);
        res.status(500).json({ error: 'internal server Error' });
    }

})

// Login Route
router.post('/login', async (req, res) => {
    try {
        // Extract username and password form request body
        const { aadharCardNumber, password } = req.body;


        // Find the user by username
        const user = await User.findOne({ aadharCardNumber: aadharCardNumber });

        // If user does not exist or password does not match, return error
        if (!user || !(await user.comparePassword(password))) {
            return res.status(401).json({ error: "Invalid username or password" });
        }

        // for generate Token
        const payload = {
            id: user.id
        }
        const token = generateToken(payload);

        // return token as response
        res.json({token})

    } catch (err) {
        console.log(err);
        res.status(500).json({ error: "Internal server Error" });
    }
})

// Profile route
router.get('/profile', jwtAuthMiddleware, async (req, res) => {
    try {
        // extract userData form jwt, this is the data which is store after verify the token in this req.user stores payload i.e id
        const userData = req.user;
        console.log("User Data : ", userData);

        const userId = userData.id;
        const user = await User.findById(userId);

        res.status(200).json({ user });
    } catch (err) {
        console.log(err);
        res.status(401).json({ errro: "Internal server error" });
    }
})

// fetch all users
router.get('/', async (req, res) => {
    try {
        const data = await User.find();
        console.log('Data fatched');
        res.status(200).json(data);
    }
    catch (err) {
        console.log(err);
        res.status(500).json({
            error: "Internal Server Error"
        });

    }
})

router.put('/profile/changePassword', jwtAuthMiddleware, async (req, res) => {
    try {

        // JWT token se user ki id milegi
        const userData = req.user;
        const userId = userData.id;

        const { oldPassword, newPassword } = req.body;

        // Validation
        if (!oldPassword || !newPassword) {
            return res.status(400).json({
                message: "Old password and new password are required"
            });
        }

        
        // User find karo
        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        // Old password verify karo
        const isMatch = await user.comparePassword(oldPassword);

        if (!isMatch) {
            return res.status(400).json({
                message: "Old password is incorrect"
            });
        }

        // New password old password jaisa nahi hona chahiye
        if (oldPassword === newPassword) {
            return res.status(400).json({
                message: "New password must be different from old password"
            });
        }

        // Password update
        user.password = newPassword;

        await user.save();

        res.status(200).json({
            message: "Password updated successfully"
        });

    } catch (err) {
        console.log(err);

        res.status(500).json({
            error: "Internal Server Error"
        });
    }
});


module.exports = router;