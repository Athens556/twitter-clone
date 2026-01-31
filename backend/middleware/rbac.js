const db = require('../models');
const Follow = db.Follow;
const Tweet = db.Tweet;

const canViewTweet = async (user, tweet) => {
    if (tweet.visibility === 'public') return true;
    if (!user) return false; // Private/Followers-only requires login
    if (tweet.userId === user.id) return true; // Author can always view

    // Check if user follows author
    const follow = await Follow.findOne({
        where: {
            followerId: user.id,
            followingId: tweet.userId
        }
    });

    return !!follow;
};

module.exports = { canViewTweet };
