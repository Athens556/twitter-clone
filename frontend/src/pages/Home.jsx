import { useState, useEffect } from 'react';
import axios from 'axios';
import Layout from '../components/Layout';
import TweetInput from '../components/TweetInput';
import TweetCard from '../components/TweetCard';

const Home = () => {
    const [tweets, setTweets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('following'); // 'following' or 'foryou'

    const fetchTweets = async () => {
        setLoading(true);
        try {
            const endpoint = activeTab === 'following' ? '/api/tweets' : '/api/tweets/recommended';
            const res = await axios.get(endpoint);
            setTweets(res.data);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching tweets:', error);
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTweets();
    }, [activeTab]);

    const handleTweetCreated = (newTweet) => {
        // If in 'following' tab, add to top. Else, maybe switch tab or valid?
        // Simple: Just refresh.
        if (activeTab === 'following') {
            setTweets([newTweet, ...tweets]);
        }
        fetchTweets();
    };

    return (
        <Layout>
            <div style={styles.header}>
                <h2 style={styles.title}>Home</h2>
                <div style={styles.tabs}>
                    <div
                        style={{ ...styles.tab, borderBottom: activeTab === 'following' ? '4px solid var(--primary-color)' : 'none', color: activeTab === 'following' ? 'white' : 'var(--secondary-text)' }}
                        onClick={() => setActiveTab('following')}
                    >
                        Following
                    </div>
                    <div
                        style={{ ...styles.tab, borderBottom: activeTab === 'foryou' ? '4px solid var(--primary-color)' : 'none', color: activeTab === 'foryou' ? 'white' : 'var(--secondary-text)' }}
                        onClick={() => setActiveTab('foryou')}
                    >
                        For You
                    </div>
                </div>
            </div>
            {activeTab === 'following' && <TweetInput onTweetCreated={handleTweetCreated} />}

            {loading ? (
                <div style={styles.loading}>Loading...</div>
            ) : (
                <>
                    {activeTab === 'foryou' && tweets.length === 0 && (
                        <div style={{ padding: '20px', textAlign: 'center', color: 'var(--secondary-text)' }}>
                            <p>No recommendations yet.</p>
                            <p style={{ fontSize: '14px' }}>Update your interests in your profile to see more!</p>
                        </div>
                    )}
                    {tweets.map(tweet => (
                        <TweetCard key={tweet.id} tweet={tweet} />
                    ))}
                </>
            )}
        </Layout>
    );
};

const styles = {
    header: {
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
        padding: '15px 15px 5px 15px',
    },
    tabs: {
        display: 'flex',
        width: '100%',
    },
    tab: {
        flex: 1,
        textAlign: 'center',
        padding: '15px 0',
        cursor: 'pointer',
        fontWeight: 'bold',
        fontSize: '15px',
        transition: 'background-color 0.2s',
        ':hover': {
            backgroundColor: 'rgba(255,255,255,0.1)'
        }
    },
    loading: {
        padding: '20px',
        textAlign: 'center',
        color: 'var(--secondary-text)',
    }
};

export default Home;
