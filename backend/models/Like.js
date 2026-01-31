module.exports = (sequelize, DataTypes) => {
    const Like = sequelize.define('Like', {}, { timestamps: false });
    return Like;
};
