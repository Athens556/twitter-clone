const db = require('../models');
const { Tweet, User, Like, Op } = db;

const getRecommendations = async (userId) => {
    try {
        const user = await User.findByPk(userId);
        if (!user || !user.interests || user.interests.length === 0) {
            // Recommendation 1: Popular tweets (Most Likes) if no interests or new user
            // Simplified: Just 10 random latest tweets that are not yours
            return await Tweet.findAll({
                where: {
                    userId: { [Op.ne]: userId },
                    visibility: 'public'
                },
                order: [['createdAt', 'DESC']],
                limit: 10,
                include: [
                    { model: User, attributes: ['id', 'username', 'avatar'] },
                    { model: Like },
                ]
            });
        }

        const interests = user.interests;

        // Recommendation 2: Content-Based Filtering
        // Find tweets where 'tags' overlaps with 'interests'
        // Postgres Array Overlap operator: &&
        const recommendedTweets = await Tweet.findAll({
            where: {
                userId: { [Op.ne]: userId },
                visibility: 'public',
                tags: { [Op.overlap]: interests } // Magic of Postgres
            },
            limit: 20,
            order: [['createdAt', 'DESC']],
            include: [
                { model: User, attributes: ['id', 'username', 'avatar'] },
                { model: Like },
            ]
        });

        // Recommendation 3: Collaborative Filtering (Bonus/Simplified)
        // Find what people who like similar things liked? 
        // Too complex for now. Stick to Tags.

        return recommendedTweets;

    } catch (error) {
        console.error('Recommendation Error:', error);
        return [];
    }
};

module.exports = { getRecommendations };
