module.exports = (sequelize, DataTypes) => {
    const Retweet = sequelize.define('Retweet', {}, { timestamps: true });
    return Retweet;
};
