import { useState, useEffect } from 'react';
import axios from 'axios';
import Layout from '../components/Layout';
import TweetInput from '../components/TweetInput';
import TweetCard from '../components/TweetCard';

const Home = () => {
    const [tweets, setTweets] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchTweets = async () => {
        try {
            const res = await axios.get('/api/tweets');
            setTweets(res.data);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching tweets:', error);
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTweets();
    }, []);

    const handleTweetCreated = (newTweet) => {
        // Add new tweet to top of list
        setTweets([newTweet, ...tweets]);
        // Optionally refetch to get full associated data (user, etc)
        fetchTweets();
    };

    return (
        <Layout>
            <div style={styles.header}>
                <h2 style={styles.title}>Home</h2>
            </div>
            <TweetInput onTweetCreated={handleTweetCreated} />
            {loading ? (
                <div style={styles.loading}>Loading...</div>
            ) : (
                tweets.map(tweet => (
                    <TweetCard key={tweet.id} tweet={tweet} />
                ))
            )}
        </Layout>
    );
};

const styles = {
    header: {
        padding: '15px',
        borderBottom: '1px solid var(--border-color)',
        position: 'sticky',
        top: 0,
        backgroundColor: 'rgba(21, 32, 43, 0.9)',
        backdropFilter: 'blur(5px)',
        zIndex: 100,
    },
    title: {
        fontSize: '20px',
        fontWeight: 'bold',
    },
    loading: {
        padding: '20px',
        textAlign: 'center',
        color: 'var(--secondary-text)',
    }
};

export default Home;
