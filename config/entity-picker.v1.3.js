// Entity picker of the v1.3 settings page

/**
 * Initialize the entity picker UI in the config page.
 * Requires jQuery and a populated watch_config['all_entities'].
 */
function initEntityPicker() {
	const container = $('#entity-picker-container');
	const listEl = $('#entity-picker-list');
	const searchInput = $('#entity-picker-search');
	const status = $('#entity-picker-status');
	const selection = $('#entity-picker-selection');

	container.show();

	if (!watch_config || !watch_config['all_entities'] || !watch_config['all_entities'].length) {
		listEl.hide();
		searchInput.closest('.form-group').hide();
		selection.hide();
		$('#entity-picker-add-favorite, #entity-picker-add-pinned').hide();
		status.html('<div class="alert alert-warning mt-2" role="alert"><svg class="bi" width="20" height="20" role="img" aria-label="Warning:"><use xlink:href="#exclamation-triangle-fill"/></svg> No entities received from Home Assistant. Check the connection settings, open the watchapp and then open these settings again.</div>');
		return;
	}

	status.text('');
	selection.text('');
	const btnFav = $('#entity-picker-add-favorite');
	const btnPinned = $('#entity-picker-add-pinned');

	const entities = watch_config['all_entities'].slice().sort(function(a, b) {
		const nameA = (a.name || a.entity_id || '').toLowerCase();
		const nameB = (b.name || b.entity_id || '').toLowerCase();
		return nameA.localeCompare(nameB);
	});

	const byDomain = {};
	for (const entity of entities) {
		const domain = entity.domain || 'unknown';
		if (!byDomain[domain]) {
			byDomain[domain] = [];
		}
		byDomain[domain].push(entity);
	}
	const domains = Object.keys(byDomain).sort();

	let selectedEntity = null;

	function escapeHtml(text) {
		return (text || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
	}

	function renderList() {
		const query = searchInput.val().trim().toLowerCase();
		const maxPerDomain = 500;
		let totalMatches = 0;
		let totalShown = 0;
		let remaining = 0;

		let html = '';
		for (const domain of domains) {
			const matched = [];
			for (const entity of byDomain[domain]) {
				const hay = ((entity.name || '') + ' ' + (entity.entity_id || '')).toLowerCase();
				if (!query || hay.indexOf(query) !== -1) {
					matched.push(entity);
				}
			}
			if (matched.length === 0) continue;

			totalMatches += matched.length;
			const show = matched.slice(0, maxPerDomain);
			const domainRemaining = matched.length - show.length;
			remaining += domainRemaining;
			totalShown += show.length;

			html += '<details class="entity-domain-group" style="margin:0.25rem 0;" data-domain="' + escapeHtml(domain) + '">';
			html += '<summary style="cursor:pointer;font-weight:bold;padding:0.25rem;">' + escapeHtml(domain) + ' (' + matched.length + ')</summary>';
			html += '<div class="entity-domain-items" style="padding-left:0.5rem;">';
			for (const entity of show) {
				const isSelected = selectedEntity && selectedEntity.entity_id === entity.entity_id;
				html += '<button type="button" class="entity-picker-item' + (isSelected ? ' selected' : '') + '" data-entity-id="' + escapeHtml(entity.entity_id) + '" data-name="' + escapeHtml(entity.name || entity.entity_id) + '" style="display:block;width:100%;text-align:left;padding:0.4rem 0.5rem;margin:0.1rem 0;background:var(--color-section-bg);border:1px solid var(--color-divider);border-radius:4px;color:var(--color-text);font-size:0.9rem;">';
				html += '<div class="entity-name" style="font-weight:500;">' + escapeHtml(entity.name || entity.entity_id) + '</div>';
				html += '<div class="entity-id" style="font-size:0.8rem;color:var(--color-text-muted);">' + escapeHtml(entity.entity_id) + '</div>';
				html += '</button>';
			}
			if (domainRemaining > 0) {
				html += '<div style="font-size:0.8rem;color:var(--color-text-muted);padding:0.25rem;">and ' + domainRemaining + ' more</div>';
			}
			html += '</div></details>';
		}

		if (!html) {
			html = '<div style="padding:0.5rem;color:var(--color-text-muted);">No matching entities.</div>';
		}
		listEl.html(html);

		status.text(totalShown + ' of ' + totalMatches + ' shown.');

		if (remaining > 0) {
			status.text(status.text() + ' Limited to 500 per group.');
		}
	}

	listEl.on('click', '.entity-picker-item', function () {
		const id = $(this).data('entity-id');
		const name = $(this).data('name');
		selectedEntity = { entity_id: id, name: name };
		listEl.find('.entity-picker-item').removeClass('selected').css('background', 'var(--color-section-bg)');
		$(this).addClass('selected').css('background', 'var(--color-accent)');
		selection.text('Selected: ' + (name !== id ? name + ' (' + id + ')' : id));
		status.text('');
	});

	let filterTimeout = null;
	function scheduleRender() {
		if (filterTimeout) clearTimeout(filterTimeout);
		filterTimeout = setTimeout(renderList, 150);
	}
	searchInput.on('input', scheduleRender);

	renderList();

	function addToList(listId, listKey, removeClass, withCustomName) {
		if (!selectedEntity) {
			status.text('Please select an entity first.');
			return;
		}
		const entityId = selectedEntity.entity_id;
		const name = selectedEntity.name;

		let exists = false;
		$(listId + ' li').each(function () {
			if ($(this).data('entity-id') === entityId) {
				exists = true;
				return false;
			}
		});
		if (exists) {
			status.text('Entity is already in the list.');
			return;
		}

		if (!Array.isArray(watch_config[listKey])) {
			watch_config[listKey] = [];
		}
		const entry = { entity_id: entityId, name: name };
		if (withCustomName) {
			// custom_name is only persisted once it has been set via the edit dialog
			entry.custom_name = '';
		}
		watch_config[listKey].push(entry);

		const displayHtml = name !== entityId ?
			'<div class="entity-info"><div class="entity-name">' + escapeHtml(name) + '</div><div class="entity-id">' + escapeHtml(entityId) + '</div></div>' :
			'<div class="entity-info"><div class="entity-name">' + escapeHtml(entityId) + '</div></div>';

		const editHtml = withCustomName ?
			'<a href="javascript:void(0)" class="edit-favorite-name" title="Set custom name"><i class="fa fa-pencil"></i></a>' :
			'';

		const li = $(
			'<li class="list-group-item" data-entity-id="' + escapeHtml(entityId) + '" data-friendly-name="' + escapeHtml(name || '') + '"' + (withCustomName ? ' data-custom-name=""' : '') + '>' +
			'<i class="fa fa-bars"></i>' +
			displayHtml +
			editHtml +
			'<a href="javascript:void(0)" class="' + removeClass + '"><i class="fa fa-trash"></i></a>' +
			'</li>'
		);

		const list = $(listId);
		list.append(li);
		if (list.hasClass('ui-sortable')) {
			list.sortable('refresh');
		} else {
			list.sortable({ handle: '.fa-bars' });
			list.disableSelection();
		}
		status.text('Added ' + name + '.');
	}

	btnFav.on('click', function () {
		addToList('#favorites-sortable', 'favorite_entities', 'remove-favorite', true);
		$('#favorites-container').show();
	});

	btnPinned.on('click', function () {
		addToList('#pinned-sortable', 'pinned_entities', 'remove-pinned');
		$('#pinned-container').show();
	});
}
