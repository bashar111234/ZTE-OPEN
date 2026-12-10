'use strict';
'require view';
'require rpc';
'require ui';

var callGet = rpc.declare({
	object: 'alqanas',
	method: 'get'
});

var callSetSnmp = rpc.declare({
	object: 'alqanas',
	method: 'set_snmp',
	params: ['snmp_en', 'snmp_comm', 'snmp_loc', 'snmp_contact']
});

return view.extend({
	load: function() {
		return callGet();
	},

	render: function(cfg) {
		cfg = cfg || {};
		var isAr = (L.env.lang === 'ar' || document.documentElement.lang === 'ar' || cfg.lang === 'ar');
		function T(ar, en) { return isAr ? ar : en; }

		function makeRow(label, fieldNode) {
			return E('div', { 'class': 'cbi-value' }, [
				E('label', { 'class': 'cbi-value-title' }, label),
				E('div', { 'class': 'cbi-value-field' }, [ fieldNode ])
			]);
		}

		var enChk = E('input', { type: 'checkbox', id: 'snmp_en' });
		if (cfg.snmp_en === '1') enChk.checked = true;

		var saveBtn = E('button', {
			type: 'button',
			'class': 'btn cbi-button cbi-button-apply',
			click: function() {
				saveBtn.disabled = true;
				callSetSnmp(
					document.getElementById('snmp_en').checked ? '1' : '0',
					document.getElementById('snmp_comm').value.trim() || 'public',
					document.getElementById('snmp_loc').value.trim() || 'Network',
					document.getElementById('snmp_contact').value.trim() || 'admin'
				).then(function() {
					saveBtn.disabled = false;
					ui.addNotification(null, E('p', T('تم الحفظ بنجاح.', 'Saved successfully.')), 'info');
				}).catch(function(err) {
					saveBtn.disabled = false;
					ui.addNotification(null, E('p', T('خطأ: ', 'Error: ') + (err.message || err)), 'danger');
				});
			}
		}, T('حفظ وتطبيق', 'Save & Apply'));

		return E('div', { 'class': 'cbi-map' + (isAr ? ' aq-rtl' : '') }, [
			E('h2', {}, 'SNMP'),
			E('div', { 'class': 'cbi-section' }, [
				makeRow(T('تفعيل SNMP', 'Enable SNMP'), enChk),
				makeRow('Community', E('input', { type: 'text', id: 'snmp_comm', 'class': 'cbi-input-text aq-ltr-input', value: cfg.snmp_comm || 'public' })),
				makeRow(T('الموقع', 'Location'), E('input', { type: 'text', id: 'snmp_loc', 'class': 'cbi-input-text aq-ltr-input', value: cfg.snmp_loc || 'Network' })),
				makeRow(T('التواصل', 'Contact'), E('input', { type: 'text', id: 'snmp_contact', 'class': 'cbi-input-text aq-ltr-input', value: cfg.snmp_contact || 'admin' }))
			]),
			E('div', { 'class': 'cbi-page-actions' }, [ saveBtn ])
		]);
	},

	handleSaveApply: null,
	handleSave: null,
	handleReset: null
});
