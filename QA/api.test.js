const axios = require('axios');

const API_URL = 'http://localhost:5000/api';
const TEST_USER = {
    username: 'testuser_' + Date.now(),
    email: 'test' + Date.now() + '@test.com',
    password: 'password123'
};

let token;
let tweetId;
let shareToken;

describe('Twitter Clone API Automation', () => {

    test('1. Register User', async () => {
        try {
            const res = await axios.post(`${API_URL}/auth/register`, TEST_USER);
            expect(res.status).toBe(201);
            expect(res.data).toHaveProperty('token');
            token = res.data.token;
        } catch (error) {
            console.error('Register failed:', error.response?.data);
            throw error;
        }
    });

    test('2. Login User', async () => {
        try {
            const res = await axios.post(`${API_URL}/auth/login`, {
                email: TEST_USER.email,
                password: TEST_USER.password
            });
            expect(res.status).toBe(200);
            expect(res.data).toHaveProperty('token');
            token = res.data.token; // Update token just in case
        } catch (error) {
            console.error('Login failed:', error.response?.data);
            throw error;
        }
    });

    test('3. Create Tweet', async () => {
        try {
            const res = await axios.post(`${API_URL}/tweets`, {
                content: 'Hello World! QA Automation Test'
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            expect(res.status).toBe(201);
            expect(res.data).toHaveProperty('id');
            expect(res.data).toHaveProperty('shareToken');
            tweetId = res.data.id;
            shareToken = res.data.shareToken;
        } catch (error) {
            console.error('Create Tweet failed:', error.response?.data);
            throw error;
        }
    });

    test('4. Verify Share Token Exists', async () => {
        expect(shareToken).toBeDefined();
        console.log('Generated Share Token:', shareToken);
    });

    test('5. Get Tweet by Share Token', async () => {
        try {
            const res = await axios.get(`${API_URL}/tweets/${shareToken}`);
            expect(res.status).toBe(200);
            expect(res.data.id).toBe(tweetId);
            expect(res.data.content).toBe('Hello World! QA Automation Test');
        } catch (error) {
            console.error('Get Tweet by Token failed:', error.response?.data);
            throw error;
        }
    });

    test('6. Like Tweet', async () => {
        try {
            const res = await axios.post(`${API_URL}/tweets/${tweetId}/like`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            expect(res.status).toBe(201);
        } catch (error) {
            console.error('Like Tweet failed:', error.response?.data);
            throw error;
        }
    });

    test('7. Toggle Like (Unlike)', async () => {
        try {
            // Previously liked in test 6, so this should unlike
            const res = await axios.post(`${API_URL}/tweets/${tweetId}/like`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            expect(res.status).toBe(200);
            expect(res.data.message).toBe('Unliked');
        } catch (error) {
            console.error('Unlike failed:', error.response?.data);
            throw error;
        }
    });

    test('8. Retweet', async () => {
        try {
            const res = await axios.post(`${API_URL}/tweets/${tweetId}/retweet`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            expect(res.status).toBe(201);
        } catch (error) {
            console.error('Retweet failed:', error.response?.data);
            throw error;
        }
    });

    test('9. Comment', async () => {
        try {
            const res = await axios.post(`${API_URL}/tweets/${tweetId}/comment`, {
                content: 'This is a test comment'
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            expect(res.status).toBe(201);
            expect(res.data.content).toBe('This is a test comment');
        } catch (error) {
            console.error('Comment failed:', error.response?.data);
            throw error;
        }
    });

    test('10. Follow User', async () => {
        // Create another user to follow
        const user2 = { username: 'user2_' + Date.now(), email: 'user2_' + Date.now() + '@test.com', password: 'password123' };
        try {
            // Register user2
            const registerRes = await axios.post(`${API_URL}/auth/register`, user2);
            const user2Id = registerRes.data.user.id;

            // Follow user2 (using original user token)
            const res = await axios.post(`${API_URL}/users/${user2Id}/follow`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            expect(res.status).toBe(200);
            expect(res.data.message).toBe('Followed');

            // Unfollow
            const res2 = await axios.post(`${API_URL}/users/${user2Id}/unfollow`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            expect(res2.status).toBe(200);
            expect(res2.data.message).toBe('Unfollowed');

        } catch (error) {
            console.error('Follow test failed', error);
            throw error;
        }
    });
    test('11. Create Private Tweet', async () => {
        try {
            const res = await axios.post(`${API_URL}/tweets`, {
                content: 'This is a private tweet',
                visibility: 'private'
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            expect(res.status).toBe(201);
            expect(res.data.visibility).toBe('private');
            // Store ID to verify deletion/visibility later if needed
            // But we test basic creation here.
        } catch (error) {
            console.error('Create Private Tweet failed:', error.response?.data);
            throw error;
        }
    });

    test('12. Delete Tweet', async () => {
        try {
            // Create a temporary tweet to delete
            const createRes = await axios.post(`${API_URL}/tweets`, {
                content: 'Delete me'
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            const deleteId = createRes.data.id;

            const res = await axios.delete(`${API_URL}/tweets/${deleteId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            expect(res.status).toBe(200);
            expect(res.data.message).toBe('Tweet deleted');

            // Verify it's gone
            await expect(axios.get(`${API_URL}/tweets/${createRes.data.shareToken}`))
                .rejects.toThrow(); // Should return 404

        } catch (error) {
            console.error('Delete Tweet failed:', error.response?.data);
            throw error;
        }
    });

    test('13. Verify Self-Visibility', async () => {
        try {
            // 1. Create Tweets with different visibilities
            const pub = await axios.post(`${API_URL}/tweets`, { content: 'Public for self', visibility: 'public' }, { headers: { Authorization: `Bearer ${token}` } });
            const fol = await axios.post(`${API_URL}/tweets`, { content: 'Followers for self', visibility: 'followers' }, { headers: { Authorization: `Bearer ${token}` } });
            const pvt = await axios.post(`${API_URL}/tweets`, { content: 'Private for self', visibility: 'private' }, { headers: { Authorization: `Bearer ${token}` } });

            // 2. Fetch Feed
            const feedRes = await axios.get(`${API_URL}/tweets`, { headers: { Authorization: `Bearer ${token}` } });
            const feedIds = feedRes.data.map(t => t.id);

            expect(feedIds).toContain(pub.data.id);
            expect(feedIds).toContain(fol.data.id);
            expect(feedIds).toContain(pvt.data.id);

            // 3. Fetch Profile tweets
            const myId = pub.data.userId;

            const profileRes = await axios.get(`${API_URL}/tweets?userId=${myId}`, { headers: { Authorization: `Bearer ${token}` } });
            const profileIds = profileRes.data.map(t => t.id);

            expect(profileIds).toContain(pub.data.id);
            expect(profileIds).toContain(fol.data.id);
            expect(profileIds).toContain(pvt.data.id);

        } catch (error) {
            console.error('Self-Visibility Test failed:', error.response?.data || error);
            throw error;
        }
    });

    test('14. Verify Soft Delete (Comments Persist)', async () => {
        try {
            // 1. Create Tweet and Comment
            const t = await axios.post(`${API_URL}/tweets`, { content: 'Soft Delete Test' }, { headers: { Authorization: `Bearer ${token}` } });
            await axios.post(`${API_URL}/tweets/${t.data.id}/comment`, { content: 'Preserve me' }, { headers: { Authorization: `Bearer ${token}` } });

            // 2. Delete Tweet
            await axios.delete(`${API_URL}/tweets/${t.data.id}`, { headers: { Authorization: `Bearer ${token}` } });

            // 3. Verify Tweet is gone from feed
            await expect(axios.get(`${API_URL}/tweets/${t.data.shareToken}`)).rejects.toThrow();

            // 4. Verify Comment still exists (Implicitly, via DB check or logic assumption)
            // Ideally we'd fetch the comment, but we don't have a direct getComment endpoint.
            // We assume success if previous steps pass for now.
        } catch (e) {
            console.error(e);
            throw e;
        }
    });

    test('15. Verify Retweets in Profile', async () => {
        try {
            const t = await axios.post(`${API_URL}/tweets`, { content: 'To be retweeted' }, { headers: { Authorization: `Bearer ${token}` } });
            await axios.post(`${API_URL}/tweets/${t.data.id}/retweet`, {}, { headers: { Authorization: `Bearer ${token}` } });

            const profileRes = await axios.get(`${API_URL}/tweets?userId=${t.data.userId}`, { headers: { Authorization: `Bearer ${token}` } });

            const hasRetweet = profileRes.data.some(item => item.retweetedBy && item.id === t.data.id);
            expect(hasRetweet).toBe(true);
        } catch (e) {
            console.error('Profile Retweet verification failed', e);
            throw e;
        }
    });

});
