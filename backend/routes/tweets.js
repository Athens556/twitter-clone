const express = require('express');
const router = express.Router();
const tweetController = require('../controllers/tweetController');
const auth = require('../middleware/auth');
const optionalAuth = require('../middleware/optionalAuth');

router.post('/', auth, tweetController.createTweet);
router.get('/', optionalAuth, tweetController.getTweets);
router.get('/recommended', auth, tweetController.getRecommendedTweets); // New ML Route
router.post('/:id/like', auth, tweetController.likeTweet);
router.post('/:id/retweet', auth, tweetController.retweet);
router.post('/:id/comment', auth, tweetController.comment);
// Update visibility
router.patch('/:id/visibility', auth, tweetController.updateVisibility);

// Delete tweet
router.delete('/:id', auth, tweetController.deleteTweet);
router.get('/:shareToken', tweetController.getTweetByToken);

module.exports = router;
