const Record = require('../models/Record');

// @desc    Get all records
// @route   GET /api/v1/records
// @access  Private
exports.getRecords = async (req, res, next) => {
  try {
    console.log(`Fetching records for user: ${req.user.id}`);
    let query;

    // Copy req.query
    const reqQuery = { ...req.query };

    // Fields to exclude from filtering
    const removeFields = ['select', 'sort', 'page', 'limit', 'startDate', 'endDate', 'search'];

    // Loop over removeFields and delete them from reqQuery
    removeFields.forEach((param) => delete reqQuery[param]);

    // Always exclude deleted records
    reqQuery.isDeleted = { $ne: true };

    // Handle date range
    if (req.query.startDate || req.query.endDate) {
      reqQuery.date = {};
      if (req.query.startDate) {
        reqQuery.date.$gte = new Date(req.query.startDate);
      }
      if (req.query.endDate) {
        reqQuery.date.$lte = new Date(req.query.endDate);
      }
    }

    // Remove keys with empty values
    Object.keys(reqQuery).forEach((key) => {
      if (reqQuery[key] === '' || reqQuery[key] === null || reqQuery[key] === undefined) {
        delete reqQuery[key];
      }
    });

    // Convert category to Regex for partial match
    if (reqQuery.category) {
      reqQuery.category = { $regex: reqQuery.category, $options: 'i' };
    }

    // Handle search (global across category and note)
    let searchFilter = {};
    if (req.query.search) {
      searchFilter = {
        $or: [
          { category: { $regex: req.query.search, $options: 'i' } },
          { note: { $regex: req.query.search, $options: 'i' } },
        ],
      };
    }


    // Create query string
    let queryStr = JSON.stringify(reqQuery);

    // Create operators ($gt, $gte, etc)
    queryStr = queryStr.replace(
      /\b(gt|gte|lt|lte|in)\b/g,
      (match) => `$${match}`
    );


    // Finding resource
    const finalQuery = { ...JSON.parse(queryStr), ...searchFilter };
    query = Record.find(finalQuery)
      .populate('user', 'name email role');

    // Select Fields
    if (req.query.select) {
      const fields = req.query.select.split(',').join(' ');
      query = query.select(fields);
    }

    // Sort
    if (req.query.sort) {
      const sortBy = req.query.sort.split(',').join(' ');
      query = query.sort(sortBy);
    } else {
      query = query.sort('-date');
    }

    // Pagination
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    const total = await Record.countDocuments(finalQuery);

    query = query.skip(startIndex).limit(limit);

    // Executing query
    const records = await query;

    // Pagination result
    const pagination = {};

    if (endIndex < total) {
      pagination.next = {
        page: page + 1,
        limit,
      };
    }

    if (startIndex > 0) {
      pagination.prev = {
        page: page - 1,
        limit,
      };
    }

    res.status(200).json({
      success: true,
      count: records.length,
      total,
      pagination,
      data: records,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single record
// @route   GET /api/v1/records/:id
// @access  Private
exports.getRecord = async (req, res, next) => {
  try {
    const record = await Record.findOne({ _id: req.params.id, isDeleted: { $ne: true } }).populate({
      path: 'user',
      select: 'name email role',
    });

    if (!record) {
      return res.status(404).json({
        success: false,
        error: 'Record not found',
      });
    }

    res.status(200).json({
      success: true,
      data: record,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Create new record
// @route   POST /api/v1/records
// @access  Private/Admin
exports.createRecord = async (req, res, next) => {
  try {
    // Add user to req.body
    req.body.user = req.user.id;

    const record = await Record.create(req.body);

    res.status(201).json({
      success: true,
      data: record,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update record
// @route   PUT /api/v1/records/:id
// @access  Private/Admin
exports.updateRecord = async (req, res, next) => {
  try {
    let record = await Record.findOne({ _id: req.params.id, isDeleted: { $ne: true } });

    if (!record) {
      return res.status(404).json({
        success: false,
        error: 'Record not found',
      });
    }

    record = await Record.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      data: record,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete record
// @route   DELETE /api/v1/records/:id
// @access  Private/Admin
exports.deleteRecord = async (req, res, next) => {
  try {
    const record = await Record.findOne({ _id: req.params.id, isDeleted: { $ne: true } });

    if (!record) {
      return res.status(404).json({
        success: false,
        error: 'Record not found',
      });
    }

    // Soft delete
    record.isDeleted = true;
    await record.save();

    res.status(200).json({
      success: true,
      data: {},
    });
  } catch (err) {
    next(err);
  }
};
