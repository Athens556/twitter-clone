import { useState } from 'react';
import axios from 'axios';

const AVAILABLE_INTERESTS = ['Tech', 'Finance', 'Art', 'Science', 'Politics', 'Sports', 'Music', 'Gaming'];

const InterestSelector = ({ interests = [], onUpdate }) => {
    const [selected, setSelected] = useState(interests || []);
    const [loading, setLoading] = useState(false);

    const toggleInterest = async (interest) => {
        let newInterests;
        if (selected.includes(interest)) {
            newInterests = selected.filter(i => i !== interest);
        } else {
            newInterests = [...selected, interest];
        }
        setSelected(newInterests);

        // Optimistic update locally, then sync
        try {
            setLoading(true);
            const token = localStorage.getItem('token');
            const user = JSON.parse(localStorage.getItem('user'));

            // We need an endpoint to update user profile/interests
            await axios.put(`/api/users/${user.id}`, { interests: newInterests }, {
                headers: { Authorization: `Bearer ${token}` }
            });

            // Update local storage user object
            const updatedUser = { ...user, interests: newInterests };
            localStorage.setItem('user', JSON.stringify(updatedUser));

            if (onUpdate) onUpdate(newInterests);
            setLoading(false);
        } catch (err) {
            console.error('Failed to update interests', err);
            setLoading(false);
            // Revert on error
            setSelected(interests);
        }
    };

    return (
        <div style={styles.container}>
            <h3 style={styles.header}>What are you interested in?</h3>
            <div style={styles.chipsContainer}>
                {AVAILABLE_INTERESTS.map(interest => (
                    <div
                        key={interest}
                        onClick={() => toggleInterest(interest)}
                        style={{
                            ...styles.chip,
                            backgroundColor: selected.includes(interest) ? 'var(--primary-color)' : 'transparent',
                            color: selected.includes(interest) ? 'white' : 'var(--text-color)',
                            border: selected.includes(interest) ? 'none' : '1px solid var(--border-color)'
                        }}
                    >
                        {interest}
                    </div>
                ))}
            </div>
            {loading && <div style={{ fontSize: '12px', color: '#888', marginTop: '5px' }}>Saving...</div>}
        </div>
    );
};

const styles = {
    container: {
        padding: '15px',
        borderBottom: '1px solid var(--border-color)',
    },
    header: {
        fontSize: '18px',
        fontWeight: 'bold',
        marginBottom: '15px',
    },
    chipsContainer: {
        display: 'flex',
        flexWrap: 'wrap',
        gap: '10px'
    },
    chip: {
        padding: '8px 16px',
        borderRadius: '20px',
        cursor: 'pointer',
        fontSize: '14px',
        fontWeight: '500',
        transition: 'all 0.2s'
    }
};

export default InterestSelector;
