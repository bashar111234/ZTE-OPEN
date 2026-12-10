'use strict';
'require view';
'require rpc';
'require ui';

var callGet = rpc.declare({
	object: 'alqanas',
	method: 'get'
});

var callSetReboot = rpc.declare({
	object: 'alqanas',
	method: 'set_reboot',
	params: ['reboot_en', 'reboot_int']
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

		var enChk = E('input', { type: 'checkbox', id: 'reb_en' });
		if (cfg.reboot_en === '1') enChk.checked = true;

		var rebOpts = [
			['daily',  T('يومياً (4:00 فجراً)', 'Daily (04:00 AM)')],
			['2days',  T('كل يومين (4:00 فجراً)', 'Every 2 Days (04:00 AM)')],
			['3days',  T('كل 3 أيام (4:00 فجراً)', 'Every 3 Days (04:00 AM)')],
			['weekly', T('أسبوعياً (الجمعة 4:00 فجراً)', 'Weekly (Fri 04:00 AM)')]
		];

		var sel = E('select', { id: 'reb_int', 'class': 'cbi-input-select' });
		rebOpts.forEach(function(o) {
			var op = E('option', { value: o[0] }, o[1]);
			if (o[0] === (cfg.reboot_int || '3days')) op.selected = true;
			sel.appendChild(op);
		});

		var saveBtn = E('button', {
			type: 'button',
			'class': 'btn cbi-button cbi-button-apply',
			click: function() {
				saveBtn.disabled = true;
				callSetReboot(
					document.getElementById('reb_en').checked ? '1' : '0',
					document.getElementById('reb_int').value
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
			E('h2', {}, T('إعادة التشغيل التلقائي', 'Auto Reboot')),
			E('div', { 'class': 'cbi-section' }, [
				makeRow(T('تفعيل', 'Enable'), enChk),
				makeRow(T('التكرار', 'Schedule'), sel)
			]),
			E('div', { 'class': 'cbi-page-actions' }, [ saveBtn ])
		]);
	},

	handleSaveApply: null,
	handleSave: null,
	handleReset: null
});
