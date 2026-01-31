import { useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const TweetInput = ({ onTweetCreated }) => {
    const [content, setContent] = useState('');
    const [visibility, setVisibility] = useState('public');
    const { user } = useAuth();

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await axios.post('/api/tweets', { content, visibility });
            setContent('');
            setVisibility('public');
            if (onTweetCreated) onTweetCreated(res.data);
        } catch (error) {
            console.error(error);
        }
    };

    const avatarUrl = user?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.username}`;

    return (
        <form onSubmit={handleSubmit} style={styles.form}>
            <img src={avatarUrl} alt="avatar" style={styles.avatar} />
            <div style={styles.inputContainer}>
                <input
                    type="text"
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="What's happening?"
                    style={styles.input}
                    required
                />
                <div style={styles.footer}>
                    <select
                        value={visibility}
                        onChange={(e) => setVisibility(e.target.value)}
                        style={styles.select}
                    >
                        <option value="public">Everyone</option>
                        <option value="followers">Followers</option>
                        <option value="private">Only Me</option>
                    </select>
                    <button type="submit" style={styles.button}>Tweet</button>
                </div>
            </div>
        </form>
    );
};

const styles = {
    form: {
        display: 'flex',
        padding: '15px',
        borderBottom: '1px solid var(--border-color)',
    },
    avatar: {
        width: '50px',
        height: '50px',
        borderRadius: '50%',
        marginRight: '15px',
    },
    inputContainer: {
        flex: 1,
    },
    input: {
        width: '100%',
        background: 'transparent',
        border: 'none',
        color: 'var(--text-color)',
        fontSize: '20px',
        outline: 'none',
        marginBottom: '10px',
    },
    footer: {
        display: 'flex',
        justifyContent: 'flex-end',
        alignItems: 'center',
        gap: '10px'
    },
    select: {
        background: 'transparent',
        color: 'var(--primary-color)',
        border: '1px solid var(--border-color)',
        borderRadius: '15px',
        padding: '5px 10px',
        cursor: 'pointer',
        fontSize: '14px'
    },
    button: {
        background: 'var(--primary-color)',
        color: 'white',
        border: 'none',
        borderRadius: '20px',
        padding: '10px 20px',
        fontWeight: 'bold',
        cursor: 'pointer',
    },
};

export default TweetInput;
