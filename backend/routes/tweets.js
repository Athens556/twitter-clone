const router = require('express').Router();
const tweetController = require('../controllers/tweetController');
const auth = require('../middleware/auth');

router.post('/', auth, tweetController.createTweet);
router.get('/', tweetController.getTweets);
router.post('/:id/like', auth, tweetController.likeTweet);
router.post('/:id/retweet', auth, tweetController.retweet);
router.post('/:id/comment', auth, tweetController.comment);
router.delete('/:id', auth, tweetController.deleteTweet);
router.get('/:shareToken', tweetController.getTweetByToken);

module.exports = router;
