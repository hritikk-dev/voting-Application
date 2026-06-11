const express = require('express');    // for server bnaan , routes bnaana, requests handles krna
const router = express.Router();
const { jwtAuthMiddleware, generateToken } = require('../jwt');
const Candidate = require('./../models/candidate');
const User = require('../models/user');


router.post('/admin/login', async (req, res) => {
    try {
        const { aadharCardNumber, password } = req.body;

        const admin = await User.findOne({ aadharCardNumber: aadharCardNumber, role: 'admin' });

        if (!admin || !(await admin.comparePassword(password))) {
            return res.status(401).json({
                error: 'Invalid admin credentials'
            });
        }
        const payload = {
            id: admin.id
        };

        const token = generateToken(payload);

        res.status(200).json({
            message: 'Admin login successful',
            token
        });

    } catch (err) {
        console.log(err);
        res.status(500).json({
            error: 'Internal Server Error'
        });
    }
});

// Fetched all candidates
router.get('/candidates', async (req, res) => {
    try {

        const data = await Candidate.find();
        console.log("Candidates fetched");
        res.status(200).json(data);

    } catch (err) {

        console.log(err);
        res.status(500).json({
            error: "Internal Server Error"
        });
    }
});

router.post('/addCandidate', jwtAuthMiddleware, async (req, res) => {
    try {

        const data = req.body;  // extract data from req.body
        // check new candidate is already exist or not 
        const existingCandidate = await Candidate.findOne({ name: data.name });

        if (existingCandidate) {
            return res.status(300).json({ message: "Warning !!! Candidate already registred" });
        }

        // Create new candidate
        const newCandidate = new Candidate(data);
        const response = await newCandidate.save();
        res.status(200).json({ message: 'Candidate added successfully', response });

    } catch (err) {
        console.log(err);
        res.status(401).json({ error: "Internal server error" });
    }
})


// update candidate data 
router.put('/updateCandidate/:candidateId', jwtAuthMiddleware, async (req, res) => {
    try {
        const candidateId = req.params.candidateId;
        const updatedData = req.body;

        const response = await Candidate.findByIdAndUpdate(
            candidateId,
            updatedData,
            {
                new: true,          // updated document return karega
                runValidators: true // schema validations chalengi
            }
        );

        if (!response) {
            return res.status(404).json({
                message: 'Candidate not found'
            });
        }

        res.status(200).json({
            message: 'Candidate updated successfully',
            candidate: response
        });

    } catch (err) {
        console.log(err);
        res.status(500).json({
            error: 'Internal Server Error'
        });
    }
});

// delete candidate
router.delete('/deleteCandidate/:candidateId', async (req, res) => {
    try {

        const candidateId = req.params.candidateId;
        const response = await Candidate.findByIdAndDelete(candidateId);

        if (!response) {
            return res.status(404).json({
                message: 'CANDIDATE NOT FOUND'
            });
        }

        res.status(200).json({ message: "CANDIDATE Deleted BY ADMIN" });

    } catch (err) {
        console.log(err);
        res.status(400).json({ error: "Internal server error" });
    }

})


router.post('/vote/:candidateId', jwtAuthMiddleware, async (req, res) => {
    try {

        const candidateId = req.params.candidateId;
        const userId = req.user.id;

        // Find voter
        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({
                error: 'USER NOT FOUND'
            });
        }

        // Admin vote nahi de sakta
        if (user.role === 'admin') {
            return res.status(403).json({
                error: 'ADMIN CANNOT VOTE'
            });
        }

        // Already voted?
        if (user.isVoted) {
            return res.status(400).json({
                error: 'YOU HAVE ALREADY VOTED'
            });
        }

        // Find candidate
        const candidate = await Candidate.findById(candidateId);

        if (!candidate) {
            return res.status(404).json({
                error: 'CANDIDATE NOT FOUND'
            });
        }

        // Add vote
        candidate.votes.push({
            user: userId,

        });

        candidate.voteCount++;

        // Mark voter as voted
        user.isVoted = true;

        await candidate.save();
        await user.save();

        res.status(200).json({
            message: 'VOTE CAST SUCCESSFULLY',
            candidateName: candidate.name,
            currentVoteCount: candidate.voteCount
        });

    } catch (err) {
        console.log(err);
        res.status(500).json({
            error: 'Internal Server Error'
        }); You
    }
}
);

// VOTE COUNT
// router.get('/vote/count', async (req, res) => {
//     try {
//         const candidates = await Candidate.find();
//         const partyVotes = {};  // this will store the party name  and total voteCoutn as in object

//         candidates.forEach((candidate) => {
//             const party = candidate.party;
//             const voteCount = candidate.votes.length;

//             if (!partyVotes[party]) {
//                 partyVotes[party] = 0;
//             }

//             partyVotes[party] += voteCount;
//         });

//         console.log(partyVotes);
//         const sortedResult = Object.entries(partyVotes).sort((a, b) => b[1] - a[1]);

//         res.status(200).json({ partyVotes });

//         console.log(sortedResult);

//     } catch (err) {
//         console.log(err);
//         res.status(400).json({ error: "Internal Server Error" });
//     }
// })
router.get('/vote/count', async (req, res) => {
    try {
        const candidates = await Candidate.find();

        const partyVotes = {};

        candidates.forEach((candidate) => {
            const party = candidate.party;
            const voteCount = candidate.votes.length;

            if (!partyVotes[party]) {
                partyVotes[party] = 0;
            }

            partyVotes[party] += voteCount;
        });

        // Object.entries convert object into array
        const sortedResult = Object.entries(partyVotes).sort((a, b) => b[1] - a[1]) // Descending order
            .map(([party, votes]) => ({
                party,
                votes
            }));

        res.status(200).json(sortedResult);

    } catch (err) {
        console.log(err);
        res.status(500).json({ error: "Internal Server Error" });
    }
});

module.exports = router;