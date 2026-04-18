const pagination = async (model, { filter = {}, limit = 10, cursor = null, sortField = '_id' }) => {
  const query = { ...filter };
  
  if (cursor) {
    query[sortField] = { $gt: cursor };
  }

  const items = await model
    .find(query)
    .sort({ [sortField]: 1 })
    .limit(limit + 1) // Fetch one extra to check if there's a next page
    .lean();

  const hasNextPage = items.length > limit;
  const results = hasNextPage ? items.slice(0, -1) : items;
  const nextCursor = hasNextPage ? results[results.length - 1][sortField] : null;

  return {
    results,
    nextCursor,
    hasNextPage,
  };
};

module.exports = pagination;
