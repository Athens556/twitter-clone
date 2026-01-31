module.exports = (sequelize, DataTypes) => {
    const Tweet = sequelize.define('Tweet', {
        content: {
            type: DataTypes.TEXT,
            allowNull: false,
            validate: {
                len: [1, 280]
            }
        },
        image: {
            type: DataTypes.STRING,
            allowNull: true
        },
        shareToken: {
            type: DataTypes.STRING,
            allowNull: false,
            defaultValue: DataTypes.UUIDV4,
            unique: true
        },
        visibility: {
            type: DataTypes.ENUM('public', 'followers', 'private'),
            defaultValue: 'public'
        },
        tags: {
            type: DataTypes.ARRAY(DataTypes.STRING),
            defaultValue: []
        }
    }, {
        paranoid: true // Enable soft deletes
    });

    return Tweet;
};
