'use strict';
/**
 * Backend Routes index - Exports all active database routes
 */

module.exports = {
  auth: require('../../api/routes/auth.db').router,
  destinations: require('../../api/routes/destinations.db'),
  trips: require('../../api/routes/trips.db'),
  notifications: require('../../api/routes/notifications.db'),
  community: require('../../api/routes/community.db'),
  reviews: require('../../api/routes/reviews.db'),
  news: require('../../api/routes/news.db'),
  admin: require('../../api/routes/admin.db'),
  travelMap: require('../../api/routes/travel-map.db'),
  favorites: require('../../api/routes/favorites.db')
};

