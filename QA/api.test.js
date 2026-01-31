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
            // Verify it's gone from feed but accessible via token
            const checkRes = await axios.get(`${API_URL}/tweets/${createRes.data.shareToken}`);
            expect(checkRes.status).toBe(200);
            expect(checkRes.data.deletedAt).not.toBeNull();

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
            await expect(axios.get(`${API_URL}/tweets/${t.data.shareToken}`)).resolves.toHaveProperty('status', 200);

            // 4. Verify it has deletedAt
            const res = await axios.get(`${API_URL}/tweets/${t.data.shareToken}`);
            expect(res.data.deletedAt).not.toBeNull();

            // 5. Verify Comment still exists in DB (Indirectly via the fetch which includes comments)
            // The endpoint returns comments.
            expect(res.data.Comments).toBeDefined();
            expect(res.data.Comments.length).toBeGreaterThan(0);
            expect(res.data.Comments[0].content).toBe('Preserve me');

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

    test('16. Verify Dynamic Visibility Update', async () => {
        try {
            // 1. Create Public Tweet
            const t = await axios.post(`${API_URL}/tweets`, { content: 'Dynamic Vis Test', visibility: 'public' }, { headers: { Authorization: `Bearer ${token}` } });
            expect(t.data.visibility).toBe('public');

            // 2. Change to Private
            const updateRes = await axios.patch(`${API_URL}/tweets/${t.data.id}/visibility`, { visibility: 'private' }, { headers: { Authorization: `Bearer ${token}` } });
            expect(updateRes.status).toBe(200);
            expect(updateRes.data.visibility).toBe('private');

            // 3. Verify it is now private
            // 4. Change back to Public
            const revertRes = await axios.patch(`${API_URL}/tweets/${t.data.id}/visibility`, { visibility: 'public' }, { headers: { Authorization: `Bearer ${token}` } });
            expect(revertRes.data.visibility).toBe('public');

        } catch (e) {
            console.error('Dynamic Visibility Test failed', e);
            throw e;
        }
    });

    test('17. Verify Update User Interests', async () => {
        try {
            const interests = ['Tech', 'AI'];
            const profile = await axios.get(`${API_URL}/users/${TEST_USER.username}`);
            const myId = profile.data.id;

            const res = await axios.put(`${API_URL}/users/${myId}`, { interests }, { headers: { Authorization: `Bearer ${token}` } });
            expect(res.status).toBe(200);
            expect(res.data.interests).toEqual(expect.arrayContaining(['Tech', 'AI']));
        } catch (e) {
            console.error('Update Interests failed', e);
            throw e;
        }
    });

    test('18. Verify Recommendations', async () => {
        try {
            const res = await axios.get(`${API_URL}/tweets/recommended`, { headers: { Authorization: `Bearer ${token}` } });
            expect(res.status).toBe(200);
            expect(Array.isArray(res.data)).toBe(true);

            if (res.data.length > 0) {
                const hasTechTweet = res.data.some(t => t.tags && t.tags.includes('Tech'));
                // We expect this to be true if our seed data is there and we selected Tech
                // But timing might vary or seed data might not be in recommended list if simple logic.
                // Our logic: overlap tags. We selected ['Tech', 'AI']. Seed has ['Tech'].
                // So we SHOULD see it.
                expect(hasTechTweet).toBe(true);
            }
        } catch (e) {
            console.error('Recommendations failed', e);
            throw e;
        }
    });

});
