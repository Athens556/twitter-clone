import { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams } from 'react-router-dom';
import TweetCard from '../components/TweetCard';
import InterestSelector from '../components/InterestSelector';
import { useAuth } from '../context/AuthContext';

import Layout from '../components/Layout';

const Profile = () => {
    const { username } = useParams();
    const { user: currentUser } = useAuth();
    const [profileUser, setProfileUser] = useState(null);
    const [tweets, setTweets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isFollowing, setIsFollowing] = useState(false);

    useEffect(() => {
        fetchProfile();
    }, [username]);

    const fetchProfile = async () => {
        try {
            const res = await axios.get(`/api/users/${username}`);
            setProfileUser(res.data);

            // Check if following
            if (currentUser && res.data.Followers) {
                const following = res.data.Followers.some(f => f.id === currentUser.id);
                setIsFollowing(following);
            }

            // Fetch user's tweets (We need a new endpoint or filter existing)
            // For now, let's rely on filtering the main feed or add ?userId=...
            // Let's just create a quick endpoint in backend or filter client side (bad for privacy).
            // Better: Add logic to getTweets to accept query param.
            const tweetsRes = await axios.get(`/api/tweets?userId=${res.data.id}`); // We need to implement this in backend
            setTweets(tweetsRes.data);

            setLoading(false);
        } catch (error) {
            console.error(error);
            setLoading(false);
        }
    };

    const handleFollow = async () => {
        try {
            if (isFollowing) {
                await axios.post(`/api/users/${profileUser.id}/unfollow`);
                setIsFollowing(false);
            } else {
                await axios.post(`/api/users/${profileUser.id}/follow`);
                setIsFollowing(true);
            }
            fetchProfile(); // Refresh stats
        } catch (error) {
            console.error(error);
            alert(error.response?.data?.error || 'Action failed');
        }
    };

    if (loading) return <div style={{ color: 'white' }}>Loading...</div>;
    if (!profileUser) return <div style={{ color: 'white' }}>User not found</div>;

    const handleInterestUpdate = (newInterests) => {
        setProfileUser(prev => ({ ...prev, interests: newInterests }));
    };

    return (
        <Layout>
            <div style={styles.header}>
                <img
                    src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${profileUser.username}`}
                    alt="avatar"
                    style={styles.avatar}
                />
                <div style={styles.info}>
                    <h2>{profileUser.username}</h2>
                    <div style={styles.stats}>
                        <span><strong>{profileUser.Following?.length || 0}</strong> Following</span>
                        <span><strong>{profileUser.Followers?.length || 0}</strong> Followers</span>
                    </div>
                </div>
                {currentUser && currentUser.id !== profileUser.id && (
                    <button onClick={handleFollow} style={isFollowing ? styles.unfollowBtn : styles.followBtn}>
                        {isFollowing ? 'Unfollow' : 'Follow'}
                    </button>
                )}
            </div>

            {currentUser && currentUser.id === profileUser.id && (
                <InterestSelector
                    interests={profileUser.interests}
                    onUpdate={handleInterestUpdate}
                />
            )}

            <div style={styles.feed}>
                {tweets.map(tweet => (
                    <TweetCard key={tweet.id} tweet={tweet} />
                ))}
                {tweets.length === 0 && <p style={{ textAlign: 'center', padding: '20px' }}>No tweets yet</p>}
            </div>
        </Layout>
    );
};

const styles = {
    header: {
        padding: '20px',
        borderBottom: '1px solid var(--border-color)',
        display: 'flex',
        alignItems: 'center',
        gap: '20px'
    },
    avatar: {
        width: '80px',
        height: '80px',
        borderRadius: '50%',
        backgroundColor: '#333'
    },
    info: {
        flex: 1
    },
    stats: {
        display: 'flex',
        gap: '15px',
        marginTop: '10px',
        color: '#8899a6',
        fontSize: '14px'
    },
    followBtn: {
        backgroundColor: 'white',
        color: 'black',
        border: 'none',
        padding: '8px 16px',
        borderRadius: '20px',
        fontWeight: 'bold',
        cursor: 'pointer'
    },
    unfollowBtn: {
        backgroundColor: 'transparent',
        color: 'white',
        border: '1px solid white',
        padding: '8px 16px',
        borderRadius: '20px',
        fontWeight: 'bold',
        cursor: 'pointer'
    },
    feed: {

    }
};

export default Profile;
