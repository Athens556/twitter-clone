const { Sequelize, DataTypes } = require('sequelize');
const dotenv = require('dotenv');

dotenv.config();

const sequelize = new Sequelize(process.env.DATABASE_URL || 'postgres://postgres:postgres@localhost:5432/twitter_clone', {
    dialect: 'postgres',
    logging: false,
});

const db = {};
db.Sequelize = Sequelize;
db.sequelize = sequelize;

const User = require('./User')(sequelize, Sequelize);
const Tweet = require('./Tweet')(sequelize, Sequelize);
const Like = require('./Like')(sequelize, Sequelize);
const Retweet = require('./Retweet')(sequelize, Sequelize);
const Comment = require('./Comment')(sequelize, Sequelize);
const Follow = require('./Follow')(sequelize, Sequelize);

// Associations
User.hasMany(Tweet, { foreignKey: 'userId' });
Tweet.belongsTo(User, { foreignKey: 'userId' });

User.hasMany(Like, { foreignKey: 'userId' });
Like.belongsTo(User, { foreignKey: 'userId' });
Tweet.hasMany(Like, { foreignKey: 'tweetId' });
Like.belongsTo(Tweet, { foreignKey: 'tweetId' });

User.hasMany(Retweet, { foreignKey: 'userId' });
Retweet.belongsTo(User, { foreignKey: 'userId' });
Tweet.hasMany(Retweet, { foreignKey: 'tweetId' });
Retweet.belongsTo(Tweet, { foreignKey: 'tweetId' });

User.hasMany(Comment, { foreignKey: 'userId' });
Comment.belongsTo(User, { foreignKey: 'userId' });
Tweet.hasMany(Comment, { foreignKey: 'tweetId' });
Comment.belongsTo(Tweet, { foreignKey: 'tweetId' });

User.belongsToMany(User, { as: 'Followers', through: 'Follow', foreignKey: 'followingId' });
User.belongsToMany(User, { as: 'Following', through: 'Follow', foreignKey: 'followerId' });

db.User = User;
db.Tweet = Tweet;
db.Like = Like;
db.Retweet = Retweet;
db.Comment = Comment;
db.Follow = Follow;

module.exports = db;

