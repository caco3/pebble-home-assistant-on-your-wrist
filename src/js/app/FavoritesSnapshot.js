/**
 * The states of the favorite entities only, small enough to read before anything
 * else, so a quick launch into the favorites can draw them right away
 */
var AppState = require('app/AppState');
var helpers = require('app/helpers');

var KEY = 'ha_favorites_snapshot';

module.exports = {
    save: function() {
        var appState = AppState.getInstance();
        var states = {};
        var favorites = appState.favoriteEntityStore.all() || [];
        for (var i = 0; i < favorites.length; i++) {
            var entity = appState.ha_state_dict && appState.ha_state_dict[favorites[i]];
            if (entity) states[favorites[i]] = entity;
        }
        localStorage.setItem(KEY, JSON.stringify(states));
    },

    load: function() {
        try {
            return JSON.parse(localStorage.getItem(KEY));
        } catch (e) {
            helpers.log_message('Unreadable favorites snapshot: ' + e);
            return null;
        }
    },

    clear: function() {
        localStorage.removeItem(KEY);
    }
};
