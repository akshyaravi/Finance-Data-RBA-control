const Record = require('../models/Record');

// @desc    Get consolidated dashboard data (calculated on the fly)
// @route   GET /api/v1/dashboard
// @access  Private (Admin, Analyst, Viewer)
exports.getDashboard = async (req, res, next) => {
  try {
    console.log(`Loading optimized dashboard data for user: ${req.user.id}`);
    
    // Use parallel processing for faster initial load
    const [summaryResult, categoryWiseResult, latestRecord, monthlySummary, recentActivity] = await Promise.all([
      // 1. Total Summary
      Record.aggregate([
        { $match: { isDeleted: { $ne: true } } },
        { $group: { _id: '$type', total: { $sum: '$amount' } } }
      ]),

      // 2. All-time Category Distribution (Expenses)
      Record.aggregate([
        { $match: { isDeleted: { $ne: true } } },
        { $group: { _id: { category: '$category', type: '$type' }, total: { $sum: '$amount' } } },
        { $project: { _id: 0, category: '$_id.category', type: '$_id.type', total: 1 } }
      ]),

      // 3. Find latest record to determine "current month" context for front-end distribution
      Record.findOne({ isDeleted: { $ne: true } }).sort('-date'),

      // 4. Monthly History (for Trend Chart)
      Record.aggregate([
        { $match: { isDeleted: { $ne: true } } },
        {
          $group: {
            _id: {
              year: { $year: '$date' },
              month: { $month: '$date' },
              type: '$type',
            },
            total: { $sum: '$amount' },
          },
        },
        {
          $group: {
            _id: { year: '$_id.year', month: '$_id.month' },
            income: { $sum: { $cond: [{ $eq: ['$_id.type', 'INCOME'] }, '$total', 0] } },
            expense: { $sum: { $cond: [{ $eq: ['$_id.type', 'EXPENSE'] }, '$total', 0] } },
          },
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
        {
          $project: {
            _id: 0,
            month: { 
              $concat: [
                { $toString: '$_id.year' }, 
                '-', 
                { $cond: [{ $lt: ['$_id.month', 10] }, { $concat: ['0', { $toString: '$_id.month' }] }, { $toString: '$_id.month' }] }
              ]
            },
            income: 1,
            expense: 1,
          },
        }
      ]),

      // 5. Recent Activity
      Record.find({ isDeleted: { $ne: true } })
        .sort('-date')
        .limit(5)
        .populate('user', 'name')
    ]);

    // Format Stats
    const stats = { income: 0, expense: 0, balance: 0 };
    summaryResult.forEach(item => {
      if (item._id === 'INCOME') stats.income = item.total;
      if (item._id === 'EXPENSE') stats.expense = item.total;
    });
    stats.balance = stats.income - stats.expense;

    // Calculate current month's category split (if records exist)
    let monthlyCategoryWise = [];
    if (latestRecord) {
      const date = new Date(latestRecord.date);
      const startOfMonth = new Date(date.getFullYear(), date.getMonth(), 1);
      const endOfMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0, 23, 59, 59);

      monthlyCategoryWise = await Record.aggregate([
        { 
          $match: { 
            isDeleted: { $ne: true }, 
            date: { $gte: startOfMonth, $lte: endOfMonth } 
          } 
        },
        { $group: { _id: { category: '$category', type: '$type' }, total: { $sum: '$amount' } } },
        { $project: { _id: 0, category: '$_id.category', type: '$_id.type', total: 1 } }
      ]);
    }

    res.status(200).json({
      success: true,
      data: {
        ...stats,
        categoryWise: categoryWiseResult,
        monthlyCategoryWise,
        monthlySummary,
        recentActivity,
      },
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get dashboard summary (Total Income, Expense, Balance)
// @route   GET /api/v1/dashboard/summary
// @access  Private
exports.getSummary = async (req, res, next) => {
  try {
    const summary = await Record.aggregate([
      { $match: { isDeleted: { $ne: true } } },
      {
        $group: {

          _id: '$type',
          total: { $sum: '$amount' },
        },
      },
    ]);

    const stats = {
      totalIncome: 0,
      totalExpense: 0,
      netBalance: 0,
    };

    summary.forEach((item) => {
      if (item._id === 'INCOME') stats.totalIncome = item.total;
      if (item._id === 'EXPENSE') stats.totalExpense = item.total;
    });
    stats.netBalance = stats.totalIncome - stats.totalExpense;

    res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get category-wise totals
// @route   GET /api/v1/dashboard/category-wise
// @access  Private
exports.getCategoryWise = async (req, res, next) => {
  try {
    const categoryWise = await Record.aggregate([
      { $match: { isDeleted: { $ne: true } } },
      {
        $group: {

          _id: '$category',
          total: { $sum: '$amount' },
        },
      },
      {
        $project: {
          _id: 0,
          category: '$_id',
          total: 1,
        },
      },
      { $sort: { total: -1 } },
    ]);

    res.status(200).json({
      success: true,
      data: categoryWise,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get monthly trends
// @route   GET /api/v1/dashboard/monthly
// @access  Private
exports.getMonthlyTrends = async (req, res, next) => {
  try {
    const monthlySummary = await Record.aggregate([
      { $match: { isDeleted: { $ne: true } } },
      {
        $group: {

          _id: {
            year: { $year: '$date' },
            month: { $month: '$date' },
            type: '$type',
          },
          total: { $sum: '$amount' },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      {
        $project: {
          _id: 0,
          month: {
            $concat: [
              { $toString: '$_id.year' },
              '-',
              {
                $cond: {
                  if: { $lt: ['$_id.month', 10] },
                  then: { $concat: ['0', { $toString: '$_id.month' }] },
                  else: { $toString: '$_id.month' },
                },
              },
            ],
          },
          type: '$_id.type',
          total: 1,
        },
      },
      {
        $group: {
          _id: '$month',
          income: {
            $sum: {
              $cond: [{ $eq: ['$type', 'INCOME'] }, '$total', 0],
            },
          },
          expense: {
            $sum: {
              $cond: [{ $eq: ['$type', 'EXPENSE'] }, '$total', 0],
            },
          },
        },
      },
      { $sort: { _id: 1 } },
      {
        $project: {
          _id: 0,
          month: '$_id',
          income: 1,
          expense: 1,
        },
      },
    ]);

    res.status(200).json({
      success: true,
      data: monthlySummary,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get recent activity (Last 10 records)
// @route   GET /api/v1/dashboard/recent
// @access  Private
exports.getRecentActivity = async (req, res, next) => {
  try {
    const recentActivity = await Record.find()
      .sort('-date')
      .limit(10)
      .populate('user', 'name email');

    res.status(200).json({
      success: true,
      data: recentActivity,
    });
  } catch (err) {
    next(err);
  }
};

