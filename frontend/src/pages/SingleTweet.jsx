import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import TweetCard from '../components/TweetCard';
import { useAuth } from '../context/AuthContext';
import Layout from '../components/Layout';

const SingleTweet = () => {
    const { token } = useParams();
    const navigate = useNavigate();
    const { user, loading: authLoading } = useAuth();
    const [tweet, setTweet] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        // Redirect if not logged in
        if (!authLoading && !user) {
            navigate('/login');
            return;
        }
        if (user) {
            fetchTweet();
        }
    }, [token, user, authLoading]);

    const fetchTweet = async () => {
        try {
            const res = await axios.get(`/api/tweets/${token}`);
            setTweet(res.data);
            setLoading(false);
        } catch (err) {
            setError('Tweet not found or invalid link');
            setLoading(false);
        }
    };

    if (loading) return <div style={styles.center}>Loading...</div>;
    if (error) return <div style={styles.center}>{error}</div>;

    return (
        <Layout>
            <div style={styles.container}>
                <div style={styles.header}>
                    <h2>Tweet</h2>
                </div>
                {tweet && (
                    <>
                        {tweet.deletedAt ? (
                            <div style={{ padding: '20px', borderBottom: '1px solid var(--border-color)', color: 'var(--secondary-text)', fontStyle: 'italic' }}>
                                This tweet has been deleted.
                            </div>
                        ) : (
                            <TweetCard tweet={tweet} onCommentAdded={fetchTweet} />
                        )}
                        <div style={styles.commentsSection}>
                            <h3>Comments</h3>
                            {tweet.Comments && tweet.Comments.length > 0 ? (
                                tweet.Comments.map(comment => (
                                    <div key={comment.id} style={styles.comment}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '5px' }}>
                                            <img
                                                src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${comment.User?.username}`}
                                                alt="avatar"
                                                style={{ width: '30px', height: '30px', borderRadius: '50%' }}
                                            />
                                            <strong>{comment.User?.username || 'Unknown'}</strong>
                                        </div>
                                        <div style={{ paddingLeft: '40px' }}>{comment.content}</div>
                                    </div>
                                ))
                            ) : (
                                <p>No comments yet.</p>
                            )}
                        </div>
                    </>
                )}
            </div>
        </Layout>
    );
};

const styles = {
    container: {
        borderRight: '1px solid var(--border-color)',
        borderLeft: '1px solid var(--border-color)',
        minHeight: '100vh',
        color: 'white'
    },
    header: {
        padding: '15px',
        borderBottom: '1px solid var(--border-color)',
        fontWeight: 'bold'
    },
    center: {
        padding: '20px',
        textAlign: 'center',
        color: 'var(--text-color)',
    },
    commentsSection: {
        padding: '15px',
        borderTop: '1px solid var(--border-color)',
    },
    comment: {
        padding: '15px',
        borderBottom: '1px solid var(--border-color)',
    }
};

export default SingleTweet;
