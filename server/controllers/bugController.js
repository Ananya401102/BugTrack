const Bug = require('../models/Bug');

const PRIORITIES = ['Low', 'Medium', 'High', 'Critical'];
const STATUSES = ['Open', 'In Progress', 'Resolved', 'Closed'];
const CATEGORIES = ['UI', 'Backend', 'Database', 'Other'];
const USER_POPULATION = [
  { path: 'reportedBy', select: 'name email' },
  { path: 'assignedTo', select: 'name email' },
];

const getReferenceId = (reference) =>
  reference && reference._id ? reference._id : reference;

const sameId = (left, right) =>
  Boolean(left && right && String(getReferenceId(left)) === String(getReferenceId(right)));

const canAccessBug = (user, bug, allowAssignee = true) => {
  if (user.role === 'admin') {
    return true;
  }

  return (
    sameId(bug.reportedBy, user._id) ||
    (allowAssignee && sameId(bug.assignedTo, user._id))
  );
};

const handleError = (error, res, next) => {
  if (error.name === 'ValidationError' || error.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid bug data' });
  }

  return next(error);
};

const createBug = async (req, res, next) => {
  const { title, description, priority, status, category, assignedTo } = req.body || {};
  const userId = req.user?._id;

  if (!userId) {
    return res.status(401).json({ message: 'Authentication required' });
  }

  if (typeof title !== 'string' || !title.trim()) {
    return res.status(400).json({ message: 'Title is required' });
  }

  if (typeof description !== 'string' || !description.trim()) {
    return res.status(400).json({ message: 'Description is required' });
  }

  try {
    const bug = new Bug({
      title: title.trim(),
      description: description.trim(),
      priority,
      status,
      category,
      reportedBy: userId,
      assignedTo,
    });

    await bug.save();
    await bug.populate(USER_POPULATION);

    return res.status(201).json({
      message: 'Bug created successfully',
      bug,
    });
  } catch (error) {
    return handleError(error, res, next);
  }
};

const getBugs = async (req, res, next) => {
  const userId = req.user?._id;
  if (!userId) {
    return res.status(401).json({ message: 'Authentication required' });
  }

  const { status, priority } = req.query;
  if (status !== undefined && (typeof status !== 'string' || !STATUSES.includes(status))) {
    return res.status(400).json({ message: 'Invalid status filter' });
  }

  if (
    priority !== undefined &&
    (typeof priority !== 'string' || !PRIORITIES.includes(priority))
  ) {
    return res.status(400).json({ message: 'Invalid priority filter' });
  }

  const filter =
    req.user.role === 'admin'
      ? {}
      : { $or: [{ reportedBy: userId }, { assignedTo: userId }] };
  if (status !== undefined) {
    filter.status = status;
  }
  if (priority !== undefined) {
    filter.priority = priority;
  }

  try {
    const bugs = await Bug.find(filter)
      .populate(USER_POPULATION)
      .sort({ createdAt: -1 });

    return res.status(200).json({
      message: 'Bugs retrieved successfully',
      bugs,
    });
  } catch (error) {
    return handleError(error, res, next);
  }
};

const getBugById = async (req, res, next) => {
  const user = req.user;
  if (!user?._id) {
    return res.status(401).json({ message: 'Authentication required' });
  }

  try {
    const bug = await Bug.findById(req.params.id).populate(USER_POPULATION);

    if (!bug) {
      return res.status(404).json({ message: 'Bug not found' });
    }

    if (!canAccessBug(user, bug)) {
      return res.status(403).json({ message: 'You are not allowed to view this bug' });
    }

    return res.status(200).json({
      message: 'Bug retrieved successfully',
      bug,
    });
  } catch (error) {
    return handleError(error, res, next);
  }
};

const updateBug = async (req, res, next) => {
  const user = req.user;
  if (!user?._id) {
    return res.status(401).json({ message: 'Authentication required' });
  }

  const body = req.body || {};
  const updates = {};

  if (Object.prototype.hasOwnProperty.call(body, 'title')) {
    if (typeof body.title !== 'string' || !body.title.trim()) {
      return res.status(400).json({ message: 'Title cannot be empty' });
    }
    updates.title = body.title.trim();
  }

  if (Object.prototype.hasOwnProperty.call(body, 'description')) {
    if (typeof body.description !== 'string' || !body.description.trim()) {
      return res.status(400).json({ message: 'Description cannot be empty' });
    }
    updates.description = body.description.trim();
  }

  if (Object.prototype.hasOwnProperty.call(body, 'priority')) {
    if (!PRIORITIES.includes(body.priority)) {
      return res.status(400).json({ message: 'Invalid priority' });
    }
    updates.priority = body.priority;
  }

  if (Object.prototype.hasOwnProperty.call(body, 'status')) {
    if (!STATUSES.includes(body.status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }
    updates.status = body.status;
  }

  if (Object.prototype.hasOwnProperty.call(body, 'category')) {
    if (body.category !== null && !CATEGORIES.includes(body.category)) {
      return res.status(400).json({ message: 'Invalid category' });
    }
    updates.category = body.category;
  }

  if (Object.prototype.hasOwnProperty.call(body, 'assignedTo')) {
    updates.assignedTo = body.assignedTo;
  }

  if (Object.keys(updates).length === 0) {
    return res.status(400).json({ message: 'No valid bug fields provided' });
  }

  try {
    const bug = await Bug.findById(req.params.id);

    if (!bug) {
      return res.status(404).json({ message: 'Bug not found' });
    }

    if (!canAccessBug(user, bug)) {
      return res.status(403).json({ message: 'You are not allowed to update this bug' });
    }

    Object.assign(bug, updates);
    await bug.save();
    await bug.populate(USER_POPULATION);

    return res.status(200).json({
      message: 'Bug updated successfully',
      bug,
    });
  } catch (error) {
    return handleError(error, res, next);
  }
};

const deleteBug = async (req, res, next) => {
  const user = req.user;
  if (!user?._id) {
    return res.status(401).json({ message: 'Authentication required' });
  }

  try {
    const bug = await Bug.findById(req.params.id);

    if (!bug) {
      return res.status(404).json({ message: 'Bug not found' });
    }

    if (!canAccessBug(user, bug, false)) {
      return res.status(403).json({ message: 'You are not allowed to delete this bug' });
    }

    await bug.deleteOne();

    return res.status(200).json({ message: 'Bug deleted successfully' });
  } catch (error) {
    return handleError(error, res, next);
  }
};

const getBugStats = async (req, res, next) => {
  const user = req.user;
  if (!user?._id) {
    return res.status(401).json({ message: 'Authentication required' });
  }

  const filter =
    user.role === 'admin'
      ? {}
      : { $or: [{ reportedBy: user._id }, { assignedTo: user._id }] };

  try {
    const [result] = await Bug.aggregate([
      { $match: filter },
      {
        $facet: {
          total: [{ $count: 'count' }],
          byStatus: [{ $group: { _id: '$status', count: { $sum: 1 } } }],
        },
      },
    ]);

    const statusCounts = Object.fromEntries(STATUSES.map((status) => [status, 0]));
    for (const { _id, count } of result?.byStatus || []) {
      if (Object.prototype.hasOwnProperty.call(statusCounts, _id)) {
        statusCounts[_id] = count;
      }
    }

    return res.status(200).json({
      message: 'Bug statistics retrieved successfully',
      stats: {
        total: result?.total[0]?.count || 0,
        byStatus: statusCounts,
      },
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = { createBug, getBugs, getBugById, updateBug, deleteBug, getBugStats };
