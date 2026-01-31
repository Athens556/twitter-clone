const db = require('../models');
const User = db.User;
const Tweet = db.Tweet;
const Follow = db.Follow;
const Like = db.Like;
const Retweet = db.Retweet;

exports.getProfile = async (req, res) => {
    try {
        const { username } = req.params;
        const user = await User.findOne({
            where: { username },
            attributes: ['id', 'username', 'avatar', 'createdAt'],
            include: [
                { model: User, as: 'Followers', attributes: ['id', 'username'] },
                { model: User, as: 'Following', attributes: ['id', 'username'] }
            ]
        });

        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        // Get Tweets (Respecting visibility, simplified: showing all public/followers for profile for now, 
        // real filtering should happen here too or in a separate call)
        // For simplicity in this step, let's return public tweets only if visitor != owner AND not following.
        // But let's just fetch tweets separately generally. 
        // Here we just return user info.

        res.json(user);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.followUser = async (req, res) => {
    try {
        const { id } = req.params; // ID of user to follow
        if (req.user.id == id) {
            return res.status(400).json({ error: 'Cannot follow yourself' });
        }

        const existingFollow = await Follow.findOne({
            where: {
                followerId: req.user.id,
                followingId: id
            }
        });

        if (existingFollow) {
            return res.status(400).json({ error: 'Already following' });
        }

        await Follow.create({
            followerId: req.user.id,
            followingId: id
        });

        res.status(200).json({ message: 'Followed' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.unfollowUser = async (req, res) => {
    try {
        const { id } = req.params;
        const follow = await Follow.findOne({
            where: {
                followerId: req.user.id,
                followingId: id
            }
        });

        if (!follow) {
            return res.status(400).json({ error: 'Not following' });
        }

        await follow.destroy();
        res.status(200).json({ message: 'Unfollowed' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.updateUser = async (req, res) => {
    try {
        const { id } = req.params;
        const { interests } = req.body;

        if (req.user.id != id) {
            return res.status(403).json({ error: 'Access denied' });
        }

        const user = await User.findByPk(id);
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        if (interests) {
            user.interests = interests;
        }

        await user.save();

        // Return updated user without password
        const updatedUser = user.toJSON();
        delete updatedUser.password;

        res.json(updatedUser);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
