const { pagination } = require('../config');

const getPagination = (query) => {
  const page = Math.max(1, parseInt(query.page) || 1);
  let limit = parseInt(query.limit) || pagination.defaultLimit;
  limit = Math.min(limit, pagination.maxLimit);
  const skip = (page - 1) * limit;
  return { page, limit, skip };
};

const formatPaginatedResponse = (data, total, page, limit) => {
  return {
    data,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      hasMore: page * limit < total,
    },
  };
};

const formatPhotoUrl = (req, filePath) => {
  if (!filePath) return null;
  if (filePath.startsWith('http')) return filePath;
  return `${req.protocol}://${req.get('host')}/${filePath.replace(/\\/g, '/')}`;
};

module.exports = { getPagination, formatPaginatedResponse, formatPhotoUrl };
