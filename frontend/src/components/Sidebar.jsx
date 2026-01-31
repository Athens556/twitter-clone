import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FaHome, FaUser, FaTwitter } from 'react-icons/fa';

const Sidebar = () => {
    const { user, logout } = useAuth();

    return (
        <div style={styles.sidebar}>
            <div style={styles.logo}>
                <FaTwitter size={30} color="white" />
            </div>
            <nav style={styles.nav}>
                <Link to="/" style={styles.link}>
                    <FaHome size={24} />
                    <span style={styles.linkText}>Home</span>
                </Link>
                <Link to={`/profile/${user?.username}`} style={styles.link}>
                    <FaUser size={24} />
                    <span style={styles.linkText}>Profile</span>
                </Link>
            </nav>
            <div style={styles.footer}>
                <div style={styles.user}>
                    <img
                        src={user?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.username}`}
                        alt="avatar"
                        style={styles.avatar}
                    />
                    <div style={styles.userInfo}>
                        <div style={styles.username}>{user?.username}</div>
                    </div>
                </div>
                <button onClick={logout} style={styles.logoutBtn}>Logout</button>
            </div>
        </div>
    );
};

const styles = {
    sidebar: {
        width: '250px',
        height: '100vh',
        position: 'fixed',
        left: 0,
        top: 0,
        borderRight: '1px solid var(--border-color)',
        padding: '20px',
        display: 'flex',
        flexDirection: 'column',
    },
    logo: {
        marginBottom: '30px',
        paddingLeft: '10px'
    },
    nav: {
        display: 'flex',
        flexDirection: 'column',
        gap: '20px',
        flex: 1
    },
    link: {
        display: 'flex',
        alignItems: 'center',
        gap: '20px',
        color: 'white',
        textDecoration: 'none',
        fontSize: '20px',
        padding: '10px',
        borderRadius: '30px',
        transition: 'background 0.2s',
        ':hover': {
            backgroundColor: 'rgba(255,255,255,0.1)'
        }
    },
    linkText: {
        fontWeight: 'bold',
        display: 'none', // Mobile first? No, default desktop
        '@media (min-width: 1000px)': {
            display: 'block'
        }
        // Simplified inline styles don't support media queries well without libraries.
        // Assuming desktop view for 'clone' usually.
        // Let's just show it.
    },
    footer: {
        marginTop: 'auto'
    },
    user: {
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        marginBottom: '20px'
    },
    avatar: {
        width: '40px',
        height: '40px',
        borderRadius: '50%',
        backgroundColor: '#333'
    },
    username: {
        fontWeight: 'bold'
    },
    logoutBtn: {
        width: '100%',
        padding: '10px',
        borderRadius: '20px',
        border: '1px solid var(--border-color)',
        background: 'transparent',
        color: 'white',
        cursor: 'pointer',
        fontWeight: 'bold'
    }
};

export default Sidebar;
