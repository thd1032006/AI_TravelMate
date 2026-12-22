'use strict';

// Express 4 needs rejected promises forwarded explicitly, including router.param.
module.exports = function asyncHandler(handler) {
  return function handle(req, res, next, ...params) {
    return handler(req, res, next, ...params).catch(next);
  };
};
