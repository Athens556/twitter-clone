const db = require('../models');
const { User, Tweet, Like } = db;
const { faker } = require('@faker-js/faker');

const CATEGORIES = {
    'Tech': ['AI', 'Coding', 'JavaScript', 'WebDev', 'Future', 'TechTrends', 'CyberSecurity', 'Cloud'],
    'Finance': ['Crypto', 'Stocks', 'Investing', 'Bitcoin', 'Economy', 'Market', 'DeFi'],
    'Art': ['Design', 'DigitalArt', 'Creative', 'NFT', 'Painting', 'Sketch', 'Photography'],
    'Science': ['Space', 'Physics', 'Biology', 'NASA', 'Innovation', 'Environment'],
    'Politics': ['News', 'World', 'Policy', 'Debate', 'Society', 'Election'],
    'Sports': ['Football', 'Basketball', 'Soccer', 'Olympics', 'Fitness', 'Gym'],
    'Music': ['Rock', 'Pop', 'Jazz', 'Release', 'Concert'],
    'Gaming': ['Esports', 'RPG', 'FPS', 'IndieDev', 'Streamer']
};

const NUM_USERS = 50;
const TWEETS_PER_USER = 5; // Approx 250 tweets

async function seed() {
    try {
        console.log('Connecting to DB...');
        // Sync but don't force clear everything, maybe just append or clear if needed.
        // Let's clear for a clean ML state.
        await db.sequelize.sync({ alter: true });

        console.log(`Generating ${NUM_USERS} users...`);
        const users = [];

        // Create ML Bot if not exists (for deterministic checks)
        const [botUser] = await User.findOrCreate({
            where: { email: 'ml_bot_faker@twitterclone.com' },
            defaults: {
                username: 'NewsBot_Global',
                password: 'password123', // hashed by hook
                avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=NewsBot'
            }
        });
        users.push(botUser);

        // Create Random Users
        for (let i = 0; i < NUM_USERS; i++) {
            const firstName = faker.person.firstName();
            const lastName = faker.person.lastName();
            const username = faker.internet.username({ firstName, lastName }) + '_' + faker.number.int({ min: 10, max: 99 });
            const email = faker.internet.email({ firstName, lastName });
            const seed = username; // For DiceBear

            // Assign random interests to user
            const interestKeys = Object.keys(CATEGORIES);
            const userInterests = faker.helpers.arrayElements(interestKeys, { min: 1, max: 3 });

            try {
                // Check if exists
                const [user] = await User.findOrCreate({
                    where: { email },
                    defaults: {
                        username,
                        password: 'password123',
                        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${seed}`,
                        interests: userInterests
                    }
                });
                users.push(user);
            } catch (e) {
                console.warn(`Skipped user ${username}: duplicate?`);
            }
        }

        console.log(`Generating Tweets for ${users.length} users...`);

        for (const user of users) {
            // Create a few tweets for each user
            const numTweets = faker.number.int({ min: 2, max: 8 });
            for (let j = 0; j < numTweets; j++) {
                // Pick a category (mostly from their interests, sometimes random)
                const interestKeys = Object.keys(CATEGORIES);
                // 70% chance to tweet about their interest
                let category;
                if (user.interests && user.interests.length > 0 && Math.random() > 0.3) {
                    category = faker.helpers.arrayElement(user.interests);
                } else {
                    category = faker.helpers.arrayElement(interestKeys);
                }

                const tags = faker.helpers.arrayElements(CATEGORIES[category], { min: 1, max: 2 });
                tags.push(category); // Ensure main category is a tag

                // Generate content
                let content = faker.lorem.sentence({ min: 5, max: 15 });
                // Append hashtags
                const hashtags = tags.map(t => `#${t}`).join(' ');
                content = `${content} ${hashtags}`;

                if (content.length > 280) content = content.substring(0, 279);

                await Tweet.create({
                    content,
                    userId: user.id,
                    tags: tags,
                    visibility: 'public', // Mostly public for ML
                    createdAt: faker.date.recent({ days: 10 }) // Randomize time for better feed
                });
            }
        }

        console.log('Seeding Compete!');
        process.exit(0);
    } catch (err) {
        console.error('Seeding failed:', err);
        process.exit(1);
    }
}

seed();
