/**
 * ConfigMessageService - Sends the settings to the bundled settings page
 * (Pebble.sendMessage("pkjs", ...), Pebble mobile app 2.0+)
 */
var Settings = require('settings');
var AppState = require('app/AppState');
var Constants = require('app/Constants');
var EntityService = require('app/EntityService');
var helpers = require('app/helpers');

// The phone launches the watchapp to open its settings, so entities may still be loading
var POLL_MS = 500;
var MAX_WAIT_MS = 20000;

function cachedEntities() {
    try {
        var states = JSON.parse(localStorage.getItem(Constants.CACHE_KEYS.STATES));
        return states ? EntityService.toPickerList(states) : null;
    } catch (e) {
        helpers.log_message('Unreadable state cache: ' + e);
        return null;
    }
}

function sendConfig(e, waited) {
    var entities = AppState.getInstance().all_entities || cachedEntities();
    var configured = Settings.option('ha_url') && Settings.option('token');

    if (!entities && configured && waited < MAX_WAIT_MS) {
        setTimeout(function() { sendConfig(e, waited + POLL_MS); }, POLL_MS);
        return;
    }

    var config = {};
    var options = Settings.option();
    for (var key in options) {
        // The token stays on the phone; saving an empty one keeps it
        if (key !== 'token' && key !== 'all_entities') config[key] = options[key];
    }
    e.respond({ config: config, entities: EntityService.withoutIgnored(entities || []) });
}

var ConfigMessageService = {
    init: function() {
        Pebble.addEventListener('configmessage', function(e) {
            var type = e.data && e.data.type;
            helpers.log_message('Config message: ' + type);

            if (type === 'getConfig') {
                sendConfig(e, 0);
            } else {
                e.respond({ error: 'Unknown message type' });
            }
        });
    }
};

module.exports = ConfigMessageService;
