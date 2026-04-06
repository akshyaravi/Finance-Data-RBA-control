const express = require('express');
const {
  getRecords,
  getRecord,
  createRecord,
  updateRecord,
  deleteRecord,
} = require('../controllers/recordController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router({ mergeParams: true });

router.use(protect);

/**
 * @swagger
 * tags:
 *   name: Records
 *   description: Financial records management
 */

/**
 * @swagger
 * /api/records:
 *   get:
 *     summary: Get all records
 *     tags: [Records]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *           enum: [INCOME, EXPENSE]
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *         description: Filter by category (partial match)
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Global search across category and note
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date
 *     responses:
 *       200:
 *         description: List of records (supports pagination and search)
 *       403:
 *         description: Forbidden for Viewers
 */

router
  .route('/')
  .get(authorize('ADMIN', 'ANALYST'), getRecords)
  /**
   * @swagger
   * /api/records:
   *   post:
   *     summary: Create new record
   *     tags: [Records]
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required: [amount, type, category]
   *             properties:
   *               amount: { type: number }
   *               type: { type: string, enum: [INCOME, EXPENSE] }
   *               category: { type: string }
   *               note: { type: string }
   *               date: { type: string, format: date }
   *     responses:
   *       201:
   *         description: Record created
   *       403:
   *         description: Not authorized (Admin only)
   */
  .post(authorize('ADMIN'), createRecord);

router
  .route('/:id')
  /**
   * @swagger
   * /api/records/{id}:
   *   get:
   *     summary: Get single record
   *     tags: [Records]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema: { type: string }
   *     responses:
   *       200:
   *         description: Record found
   *       404:
   *         description: Record not found
   */
  .get(authorize('ADMIN', 'ANALYST'), getRecord)

  /**
   * @swagger
   * /api/records/{id}:
   *   put:
   *     summary: Update record
   *     tags: [Records]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *     requestBody:
   *       content:
   *         application/json:
   *           schema: { type: object }
   *     responses:
   *       200:
   *         description: Updated successfully
   *       403:
   *         description: Not authorized (Admin only)
   */
  .put(authorize('ADMIN'), updateRecord)
  /**
   * @swagger
   * /api/records/{id}:
   *   delete:
   *     summary: Delete record
   *     tags: [Records]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *     responses:
   *       200:
   *         description: Deleted successfully
   *       403:
   *         description: Not authorized (Admin only)
   */
  .delete(authorize('ADMIN'), deleteRecord);

module.exports = router;
