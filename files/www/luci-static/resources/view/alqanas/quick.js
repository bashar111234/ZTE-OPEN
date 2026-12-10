'use strict';
'require view';
'require rpc';
'require ui';

var callGet = rpc.declare({
	object: 'alqanas',
	method: 'get'
});

var callApply = rpc.declare({
	object: 'alqanas',
	method: 'apply',
	params: [
		'hostname', 'ipaddr', 'netmask', 'gateway',
		'vlan_en', 'vlan',
		'op_mode', 'wds_band', 'wds_ssid', 'wds_key',
		'mesh_band', 'mesh_id', 'mesh_key', 'mesh_vlan', 'mesh_ip', 'mesh_mask',
		'ssid2', 'ch2', 'tx2',
		'ssid5', 'ch5', 'tx5',
		'passwd', 'reboot_en', 'reboot_int', 'disable_reset',
		'snmp_en', 'snmp_comm', 'snmp_loc', 'snmp_contact'
	]
});

return view.extend({
	load: function() {
		return callGet();
	},

	render: function(cfg) {
		cfg = cfg || {};
		var oldIp = cfg.ipaddr || '';
		var isAr = (L.env.lang === 'ar' || document.documentElement.lang === 'ar' || cfg.lang === 'ar');

		function T(ar, en) { return isAr ? ar : en; }

		function makeSelect(id, opts, val, onchange) {
			var attrs = { id: id, 'class': 'cbi-input-select aq-ltr-input' };
			if (onchange) attrs.change = onchange;
			var s = E('select', attrs);
			opts.forEach(function(o) {
				var op = E('option', { value: o[0] }, o[1]);
				if (String(o[0]) === String(val)) op.selected = true;
				s.appendChild(op);
			});
			return s;
		}

		function makeRow(label, fieldNode, rowId) {
			var attrs = { 'class': 'cbi-value' };
			if (rowId) attrs.id = rowId;
			return E('div', attrs, [
				E('label', { 'class': 'cbi-value-title' }, label),
				E('div', { 'class': 'cbi-value-field' }, [ fieldNode ])
			]);
		}

		var modeOpts = [
			['ap',      T('اكسس', 'Access Point')],
			['wds_ap',  T('مرسل WDS', 'WDS Transmitter')],
			['wds_sta', T('مستقبل WDS', 'WDS Receiver')],
			['mesh',    'Mesh']
		];
		var bandOpts = [
			['5g', '5G'],
			['2g', '2.4G']
		];
		var ch2Opts = [['auto', T('تلقائي', 'Auto')]];
		for (var i = 1; i <= 11; i++) ch2Opts.push([String(i), T('القناة ', 'Channel ') + i]);

		var ch5Opts = [
			['auto', T('تلقائي', 'Auto')],
			['36', '36 (5180 MHz)'], ['40', '40 (5200 MHz)'], ['44', '44 (5220 MHz)'], ['48', '48 (5240 MHz)'],
			['149', '149 (5745 MHz)'], ['153', '153 (5765 MHz)'],
			['157', '157 (5785 MHz)'], ['161', '161 (5805 MHz)']
		];
		var txOpts = [
			['auto', T('تلقائي', 'Default')],
			['15', '15 dBm'], ['18', '18 dBm'], ['20', '20 dBm'],
			['23', '23 dBm'], ['25', '25 dBm'], ['27', '27 dBm'],
			['30', '30 dBm']
		];
		var maskOpts = [
			['255.255.255.0', '255.255.255.0 (/24)'],
			['255.255.0.0', '255.255.0.0 (/16)'],
			['255.0.0.0', '255.0.0.0 (/8)']
		];
		var rebOpts = [
			['daily',  T('يومياً (4:00 فجراً)', 'Daily (04:00 AM)')],
			['2days',  T('كل يومين (4:00 فجراً)', 'Every 2 Days (04:00 AM)')],
			['3days',  T('كل 3 أيام (4:00 فجراً)', 'Every 3 Days (04:00 AM)')],
			['weekly', T('أسبوعياً (الجمعة 4:00 فجراً)', 'Weekly (Fri 04:00 AM)')]
		];

		var updateModeVisibility = function() {
			var m = document.getElementById('aq_mode').value;
			document.getElementById('row_wds_band').style.display = (m === 'wds_ap' || m === 'wds_sta') ? '' : 'none';
			document.getElementById('row_wds_ssid').style.display = (m === 'wds_sta') ? '' : 'none';
			document.getElementById('row_wds_key').style.display  = (m === 'wds_ap' || m === 'wds_sta') ? '' : 'none';

			var isMesh = (m === 'mesh');
			['row_mesh_band', 'row_mesh_id', 'row_mesh_key', 'row_mesh_vlan', 'row_mesh_ip', 'row_mesh_mask'].forEach(function(id) {
				document.getElementById(id).style.display = isMesh ? '' : 'none';
			});
		};

		var updateVlanVisibility = function() {
			var en = document.getElementById('aq_vlan_en').checked;
			document.getElementById('row_vlan_id').style.display = en ? '' : 'none';
		};

		var vlanChk = E('input', { type: 'checkbox', id: 'aq_vlan_en', change: updateVlanVisibility });
		if (cfg.vlan_en === '1') vlanChk.checked = true;

		var snmpChk = E('input', { type: 'checkbox', id: 'aq_snmp_en' });
		if (cfg.snmp_en === '1') snmpChk.checked = true;

		var rebChk = E('input', { type: 'checkbox', id: 'aq_reb_en' });
		if (cfg.reboot_en === '1') rebChk.checked = true;

		var rstChk = E('input', { type: 'checkbox', id: 'aq_rst_dis' });
		if (cfg.disable_reset === '1') rstChk.checked = true;

		var tabWifi = E('div', { 'data-tab': 'wifi', 'data-tab-title': T('الواي فاي', 'Wi-Fi') }, [
			makeRow(T('وضع التشغيل', 'Mode'), makeSelect('aq_mode', modeOpts, cfg.op_mode || 'ap', updateModeVisibility)),
			makeRow(T('تردد WDS', 'WDS Band'), makeSelect('aq_wds_band', bandOpts, cfg.wds_band || '5g'), 'row_wds_band'),
			makeRow(T('اسم شبكة المرسل', 'Target SSID'), E('input', { type: 'text', id: 'aq_wds_ssid', 'class': 'cbi-input-text aq-ltr-input', value: cfg.wds_ssid || '' }), 'row_wds_ssid'),
			makeRow(T('كلمة مرور WDS', 'WDS Key'), E('input', { type: 'password', id: 'aq_wds_key', 'class': 'cbi-input-password aq-ltr-input', value: cfg.wds_key || '' }), 'row_wds_key'),

			makeRow(T('تردد Mesh', 'Mesh Band'), makeSelect('aq_mesh_band', bandOpts, cfg.mesh_band || '5g'), 'row_mesh_band'),
			makeRow(T('اسم شبكة Mesh', 'Mesh ID'), E('input', { type: 'text', id: 'aq_mesh_id', 'class': 'cbi-input-text aq-ltr-input', value: cfg.mesh_id || 'MESH-NET' }), 'row_mesh_id'),
			makeRow(T('كلمة مرور Mesh', 'Mesh Key'), E('input', { type: 'password', id: 'aq_mesh_key', 'class': 'cbi-input-password aq-ltr-input', value: cfg.mesh_key || '' }), 'row_mesh_key'),
			makeRow(T('VLAN الخاص بالـ Mesh', 'Mesh VLAN'), E('input', { type: 'text', id: 'aq_mesh_vlan', 'class': 'cbi-input-text aq-ltr-input', value: cfg.mesh_vlan || '' }), 'row_mesh_vlan'),
			makeRow(T('IP الخاص بالـ Mesh', 'Mesh IP'), E('input', { type: 'text', id: 'aq_mesh_ip', 'class': 'cbi-input-text aq-ltr-input', value: cfg.mesh_ip || '' }), 'row_mesh_ip'),
			makeRow(T('قناع شبكة Mesh', 'Mesh Netmask'), makeSelect('aq_mesh_mask', maskOpts, cfg.mesh_mask || '255.255.255.0'), 'row_mesh_mask'),

			makeRow(T('اسم شبكة 2.4G', '2.4G SSID'), E('input', { type: 'text', id: 'aq_ssid2', 'class': 'cbi-input-text aq-ltr-input', value: cfg.ssid2 || '' })),
			makeRow(T('قناة 2.4G', '2.4G Channel'), makeSelect('aq_ch2', ch2Opts, cfg.ch2 || '11')),
			makeRow(T('قوة بث 2.4G', '2.4G TX Power'), makeSelect('aq_tx2', txOpts, cfg.tx2 || '30')),
			makeRow(T('اسم شبكة 5G', '5G SSID'), E('input', { type: 'text', id: 'aq_ssid5', 'class': 'cbi-input-text aq-ltr-input', value: cfg.ssid5 || '' })),
			makeRow(T('قناة 5G', '5G Channel'), makeSelect('aq_ch5', ch5Opts, cfg.ch5 || '149')),
			makeRow(T('قوة بث 5G', '5G TX Power'), makeSelect('aq_tx5', txOpts, cfg.tx5 || '27'))
		]);

		var tabNet = E('div', { 'data-tab': 'net', 'data-tab-title': T('الشبكة و VLAN', 'Network & VLAN') }, [
			makeRow(T('عنوان IP', 'IP Address'), E('input', { type: 'text', id: 'aq_ip', 'class': 'cbi-input-text aq-ltr-input', value: cfg.ipaddr || '' })),
			makeRow(T('قناع الشبكة', 'Netmask'), makeSelect('aq_mask', maskOpts, cfg.netmask || '255.255.255.0')),
			makeRow(T('البوابة (Gateway)', 'Gateway'), E('input', { type: 'text', id: 'aq_gw', 'class': 'cbi-input-text aq-ltr-input', value: cfg.gateway || '' })),
			makeRow(T('تفعيل VLAN', 'Enable VLAN'), vlanChk),
			makeRow(T('رقم VLAN', 'VLAN ID'), E('input', { type: 'text', id: 'aq_vlan', 'class': 'cbi-input-text aq-ltr-input', value: cfg.vlan || '' }), 'row_vlan_id')
		]);

		var tabSnmp = E('div', { 'data-tab': 'snmp', 'data-tab-title': 'SNMP' }, [
			makeRow(T('تفعيل SNMP', 'Enable SNMP'), snmpChk),
			makeRow(T('Community', 'Community'), E('input', { type: 'text', id: 'aq_snmp_comm', 'class': 'cbi-input-text aq-ltr-input', value: cfg.snmp_comm || 'public' })),
			makeRow(T('الموقع', 'Location'), E('input', { type: 'text', id: 'aq_snmp_loc', 'class': 'cbi-input-text aq-ltr-input', value: cfg.snmp_loc || 'Network' })),
			makeRow(T('التواصل', 'Contact'), E('input', { type: 'text', id: 'aq_snmp_contact', 'class': 'cbi-input-text aq-ltr-input', value: cfg.snmp_contact || 'admin' }))
		]);

		var tabSys = E('div', { 'data-tab': 'sys', 'data-tab-title': T('الجهاز وكلمة المرور', 'Device & Password') }, [
			makeRow(T('اسم الجهاز', 'Hostname'), E('input', { type: 'text', id: 'aq_host', 'class': 'cbi-input-text aq-ltr-input', value: cfg.hostname || '' })),
			makeRow(T('كلمة المرور الجديدة', 'New Password'), E('input', { type: 'password', id: 'aq_pass', 'class': 'cbi-input-password aq-ltr-input' })),
			makeRow(T('تأكيد كلمة المرور', 'Confirm Password'), E('input', { type: 'password', id: 'aq_pass2', 'class': 'cbi-input-password aq-ltr-input' })),
			makeRow(T('تعطيل زر الفرمتة', 'Disable Reset Button'), rstChk)
		]);

		var tabReb = E('div', { 'data-tab': 'reb', 'data-tab-title': T('إعادة التشغيل التلقائي', 'Auto Reboot') }, [
			makeRow(T('تفعيل', 'Enable'), rebChk),
			makeRow(T('التكرار', 'Schedule'), makeSelect('aq_reb_int', rebOpts, cfg.reboot_int || '3days'))
		]);

		var saveBtn = E('button', {
			type: 'button',
			'class': 'btn cbi-button cbi-button-apply',
			click: function() {
				var p1 = document.getElementById('aq_pass').value;
				var p2 = document.getElementById('aq_pass2').value;
				if (p1 !== p2) {
					ui.addNotification(null, E('p', T('كلمتا المرور غير متطابقتين!', 'Passwords do not match!')), 'danger');
					return;
				}
				var vlanEn = document.getElementById('aq_vlan_en').checked ? '1' : '0';
				var vlan = document.getElementById('aq_vlan').value.trim();
				if (vlanEn === '1' && (!/^\d+$/.test(vlan) || +vlan < 1 || +vlan > 4094)) {
					ui.addNotification(null, E('p', T('رقم VLAN غير صحيح (1 - 4094).', 'Invalid VLAN ID (1 - 4094).')), 'danger');
					return;
				}
				var newIp = document.getElementById('aq_ip').value.trim();

				saveBtn.disabled = true;
				saveBtn.textContent = T('جاري الحفظ...', 'Saving...');

				callApply(
					document.getElementById('aq_host').value.trim(),
					newIp,
					document.getElementById('aq_mask').value,
					document.getElementById('aq_gw').value.trim(),
					vlanEn,
					vlan,
					document.getElementById('aq_mode').value,
					document.getElementById('aq_wds_band').value,
					document.getElementById('aq_wds_ssid').value.trim(),
					document.getElementById('aq_wds_key').value,
					document.getElementById('aq_mesh_band').value,
					document.getElementById('aq_mesh_id').value.trim(),
					document.getElementById('aq_mesh_key').value,
					document.getElementById('aq_mesh_vlan').value.trim(),
					document.getElementById('aq_mesh_ip').value.trim(),
					document.getElementById('aq_mesh_mask').value,
					document.getElementById('aq_ssid2').value.trim(),
					document.getElementById('aq_ch2').value,
					document.getElementById('aq_tx2').value,
					document.getElementById('aq_ssid5').value.trim(),
					document.getElementById('aq_ch5').value,
					document.getElementById('aq_tx5').value,
					p1,
					document.getElementById('aq_reb_en').checked ? '1' : '0',
					document.getElementById('aq_reb_int').value,
					document.getElementById('aq_rst_dis').checked ? '1' : '0',
					document.getElementById('aq_snmp_en').checked ? '1' : '0',
					document.getElementById('aq_snmp_comm').value.trim(),
					document.getElementById('aq_snmp_loc').value.trim(),
					document.getElementById('aq_snmp_contact').value.trim()
				).then(function() {
					saveBtn.disabled = false;
					saveBtn.textContent = T('حفظ وتطبيق', 'Save & Apply');
					if (newIp && newIp !== oldIp) {
						ui.addNotification(null, E('p', [
							T('تم الحفظ! ', 'Saved! '),
							E('a', { href: 'http://' + newIp + '/cgi-bin/luci/' }, 'http://' + newIp + '/cgi-bin/luci/')
						]), 'info');
					} else {
						ui.addNotification(null, E('p', T('تم الحفظ والتطبيق بنجاح.', 'Saved and applied successfully.')), 'info');
					}
				}).catch(function(err) {
					saveBtn.disabled = false;
					saveBtn.textContent = T('حفظ وتطبيق', 'Save & Apply');
					ui.addNotification(null, E('p', T('خطأ: ', 'Error: ') + (err.message || err)), 'danger');
				});
			}
		}, T('حفظ وتطبيق', 'Save & Apply'));

		var tabContainer = E('div', {}, [ tabWifi, tabNet, tabSnmp, tabSys, tabReb ]);
		var rootNode = E('div', { 'class': 'cbi-map' + (isAr ? ' aq-rtl' : '') }, [
			E('h2', {}, T('الإعدادات السريعة', 'Quick Setup')),
			E('div', { 'class': 'cbi-section' }, [
				tabContainer
			]),
			E('div', { 'class': 'cbi-page-actions' }, [ saveBtn ])
		]);

		ui.tabs.initTabGroup(tabContainer.childNodes);
		setTimeout(function() {
			updateModeVisibility();
			updateVlanVisibility();
		}, 0);

		return rootNode;
	},

	handleSaveApply: null,
	handleSave: null,
	handleReset: null
});
