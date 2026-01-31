module.exports = (sequelize, DataTypes) => {
    const Comment = sequelize.define('Comment', {
        content: {
            type: DataTypes.TEXT,
            allowNull: false,
            validate: {
                len: [1, 280]
            }
        }
    }, { timestamps: true });

    return Comment;
};
