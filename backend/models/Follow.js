module.exports = (sequelize, DataTypes) => {
    const Follow = sequelize.define('Follow', {}, { timestamps: false });
    return Follow;
};
