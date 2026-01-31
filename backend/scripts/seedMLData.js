const db = require('../models');
const { User, Tweet } = db;

const CATEGORIES = {
    'Tech': ['AI', 'Coding', 'JavaScript', 'WebDev', 'Future', 'TechTrends'],
    'Finance': ['Crypto', 'Stocks', 'Investing', 'Bitcoin', 'Economy', 'Market'],
    'Art': ['Design', 'DigitalArt', 'Creative', 'NFT', 'Painting', 'Sketch'],
    'Science': ['Space', 'Physics', 'Biology', 'NASA', 'Innovation'],
    'Politics': ['News', 'World', 'Policy', 'Debate', 'Society']
};

const SAMPLE_TWEETS = [
    // Tech
    { content: "AI is changing the world faster than we think! #AI #Future", tags: ['Tech', 'AI', 'Future'] },
    { content: "Just deployed my first React app using Vite! 🚀 #WebDev #Coding", tags: ['Tech', 'Coding', 'WebDev'] },
    { content: "Python vs JavaScript? The eternal debate. #Coding #TechTrends", tags: ['Tech', 'Coding'] },

    // Finance
    { content: "Bitcoin hitting new highs! Is it time to buy? #Crypto #Bitcoin", tags: ['Finance', 'Crypto', 'Bitcoin'] },
    { content: "The stock market is volatile today. Stay safe investors. #Stocks #Market", tags: ['Finance', 'Stocks'] },
    { content: "Investing in yourself is the best ROI. #Investing #Economy", tags: ['Finance', 'Investing'] },

    // Art
    { content: "Working on a new digital sketch. Inspiration is everywhere. 🎨 #Art #Sketch", tags: ['Art', 'Sketch', 'DigitalArt'] },
    { content: "Minimalist design is timeless. #Design #Creative", tags: ['Art', 'Design'] },

    // Science
    { content: "James Webb telescope images are mind blowing! 🌌 #Space #NASA", tags: ['Science', 'Space', 'NASA'] },
    { content: "Quantum physics is confusing but fascinating. #Physics #Science", tags: ['Science', 'Physics'] }
];

async function seed() {
    try {
        console.log('Syncing DB...');
        // We use alter: true to update schema with new columns if they don't exist
        await db.sequelize.sync({ alter: true });

        console.log('Creating ML Bot User...');
        const [botUser] = await User.findOrCreate({
            where: { email: 'ml_bot@twitterclone.com' },
            defaults: {
                username: 'NewsBot_AI',
                password: 'password123',
                avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=NewsBot'
            }
        });

        console.log('Seeding Tweets...');
        for (const t of SAMPLE_TWEETS) {
            await Tweet.create({
                content: t.content,
                tags: t.tags,
                userId: botUser.id,
                visibility: 'public'
            });
        }

        console.log('Seeding Complete! Added ' + SAMPLE_TWEETS.length + ' tagged tweets.');
        process.exit(0);
    } catch (err) {
        console.error('Seeding failed:', err);
        process.exit(1);
    }
}

seed();
