import Sidebar from './Sidebar';

const Layout = ({ children }) => {
    return (
        <div style={styles.container}>
            <Sidebar />
            <main style={styles.main}>
                {children}
            </main>
            {/* Optional: Right sidebar for trends */}
        </div>
    );
};

const styles = {
    container: {
        display: 'flex',
        minHeight: '100vh',
        maxWidth: '1200px',
        margin: '0 auto',
    },
    main: {
        flex: 1,
        marginLeft: '250px', // Sidebar width
        borderRight: '1px solid var(--border-color)',
        minHeight: '100vh',
        maxWidth: '600px'
    }
};

export default Layout;
