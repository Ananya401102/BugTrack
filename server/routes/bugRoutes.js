const express = require('express');
const {
  createBug,
  getBugs,
  getBugById,
  updateBug,
  deleteBug,
  getBugStats,
} = require('../controllers/bugController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/', getBugs);
router.post('/', createBug);
router.get('/stats', getBugStats);
router.get('/:id', getBugById);
router.put('/:id', updateBug);
router.delete('/:id', deleteBug);

module.exports = router;
