const express = require('express');
const controller = require('../controllers/authorController');

const router = express.Router();

router.get('/', controller.getAllAuthors);
router.get('/:id', controller.getAuthorById);
router.get('/:id/books', controller.getAuthorBooks);

module.exports = router;
