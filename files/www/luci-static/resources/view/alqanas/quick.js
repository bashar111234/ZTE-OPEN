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
	params: ['hostname', 'ipaddr', 'netmask', 'vlan', 'ssid2', 'ch2', 'tx2', 'ssid5', 'ch5', 'tx5', 'passwd', 'reboot_en', 'reboot_int', 'disable_reset']
});

return view.extend({
	load: function() {
		return callGet();
	},

	render: function(cfg) {
		cfg = cfg || {};
		var oldIp = cfg.ipaddr || '';

		var style = E('style', {}, [
			'.aq-wrap { direction: rtl; text-align: right; max-width: 820px; margin: 12px auto 30px; }',
			'.aq-header { display: flex; justify-content: space-between; align-items: center; padding: 14px 18px; border-bottom: 1px solid rgba(148,163,184,0.16); margin-bottom: 14px; }',
			'.aq-title { font-size: 1.15rem; font-weight: 700; color: #f1f5f9; margin: 0; }',
			'.aq-sub { font-size: 12px; color: #94a3b8; }',
			'.aq-tabs { display: flex; flex-wrap: wrap; gap: 8px; padding: 0 18px 14px; border-bottom: 1px solid rgba(148,163,184,0.12); }',
			'.aq-tab { cursor: pointer; padding: 8px 16px; border-radius: 8px; font-size: 13px; font-weight: 600; color: #cbd5e1; background: rgba(9,12,18,0.65); border: 1px solid rgba(148,163,184,0.18); transition: all 0.15s; }',
			'.aq-tab:hover { border-color: rgba(56,189,248,0.5); color: #fff; }',
			'.aq-tab.active { background: rgba(56,189,248,0.16); border-color: rgba(56,189,248,0.65); color: #38bdf8; }',
			'.aq-pane { display: none; padding: 18px; }',
			'.aq-pane.active { display: block; }',
			'.aq-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 14px; }',
			'.aq-field { display: flex; flex-direction: column; gap: 6px; margin-bottom: 12px; }',
			'.aq-field label { font-size: 13px; font-weight: 600; color: #cbd5e1; }',
			'.aq-field input[type="text"], .aq-field input[type="password"], .aq-field select { width: 100%; box-sizing: border-box; padding: 9px 12px; border-radius: 8px; background: rgba(9,12,18,0.85) !important; border: 1px solid rgba(148,163,184,0.24) !important; color: #f8fafc !important; font-size: 13.5px; height: auto !important; }',
			'.aq-field input.ltr { direction: ltr; text-align: left; }',
			'.aq-hint { font-size: 11.5px; color: #94a3b8; }',
			'.aq-check { display: flex; align-items: center; gap: 10px; padding: 12px 14px; border-radius: 8px; background: rgba(9,12,18,0.55); border: 1px solid rgba(148,163,184,0.16); cursor: pointer; margin-bottom: 14px; }',
			'.aq-check input { width: 18px; height: 18px; margin: 0; }',
			'.aq-actions { display: flex; justify-content: flex-end; gap: 10px; padding: 14px 18px; border-top: 1px solid rgba(148,163,184,0.14); }',
			'.aq-btn { cursor: pointer; padding: 10px 26px; border-radius: 8px; font-size: 14px; font-weight: 600; color: #f1f5f9; background: linear-gradient(180deg, #162236 0%, #0f172a 100%); border: 1px solid rgba(56,189,248,0.55); transition: all 0.18s; }',
			'.aq-btn:hover { border-color: #38bdf8; box-shadow: 0 0 14px rgba(56,189,248,0.22); }',
			'.aq-msg { margin: 0 18px 14px; padding: 11px 14px; border-radius: 8px; font-size: 13px; display: none; }',
			'.aq-msg.ok { display: block; background: rgba(16,185,129,0.14); border: 1px solid rgba(16,185,129,0.4); color: #6ee7b7; }',
			'.aq-msg.err { display: block; background: rgba(239,68,68,0.14); border: 1px solid rgba(239,68,68,0.4); color: #fca5a5; }'
		].join('\n'));

		function makeSelect(id, opts, val) {
			var s = E('select', { id: id, class: 'ltr' });
			opts.forEach(function(o) {
				var op = E('option', { value: o[0] }, o[1]);
				if (String(o[0]) === String(val)) op.selected = true;
				s.appendChild(op);
			});
			return s;
		}

		var ch2Opts = [['auto','تلقائي (Auto)']];
		for (var i = 1; i <= 11; i++) ch2Opts.push([String(i), 'القناة ' + i]);

		var ch5Opts = [['auto','تلقائي (Auto)'],['36','36 (5180 MHz)'],['40','40 (5200 MHz)'],['44','44 (5220 MHz)'],['48','48 (5240 MHz)'],['52','52 DFS (5260 MHz)'],['56','56 DFS (5280 MHz)'],['60','60 DFS (5300 MHz)'],['64','64 DFS (5320 MHz)'],['100','100 DFS (5500 MHz)'],['104','104 DFS (5520 MHz)'],['108','108 DFS (5540 MHz)'],['112','112 DFS (5560 MHz)'],['116','116 DFS (5580 MHz)'],['132','132 DFS (5660 MHz)'],['136','136 DFS (5680 MHz)'],['140','140 DFS (5700 MHz)'],['149','149 (5745 MHz)'],['153','153 (5765 MHz)'],['157','157 (5785 MHz)'],['161','161 (5805 MHz)']];
		var txOpts = [['auto','الافتراضي (Default)'],['15','15 dBm'],['18','18 dBm'],['20','20 dBm'],['23','23 dBm'],['25','25 dBm'],['27','27 dBm'],['30','30 dBm (أقصى طاقة)']];
		var maskOpts = [['255.255.255.0','255.255.255.0 (/24 - موصى به)'],['255.0.0.0','255.0.0.0 (/8)']];
		var rebOpts = [['daily','يومياً الساعة 4:00 فجراً'],['2days','كل يومين الساعة 4:00 فجراً'],['3days','كل 3 أيام الساعة 4:00 فجراً'],['weekly','أسبوعياً (الجمعة 4:00 فجراً)']];

		var tabs = [
			['wifi', 'واي فاي'],
			['net', 'IP و VLAN'],
			['sys', 'الاسم وكلمة المرور'],
			['reb', 'إعادة التشغيل'],
			['rst', 'زر الفرمتة']
		];

		var tabBar = E('div', { class: 'aq-tabs' });
		var panes = {};

		panes.wifi = E('div', { class: 'aq-pane active', 'data-pane': 'wifi' }, [
			E('div', { class: 'aq-grid' }, [
				E('div', { class: 'aq-field' }, [
					E('label', {}, 'اسم شبكة 2.4G'),
					E('input', { type: 'text', id: 'aq_ssid2', class: 'ltr', value: cfg.ssid2 || '' })
				]),
				E('div', { class: 'aq-field' }, [
					E('label', {}, 'اسم شبكة 5G'),
					E('input', { type: 'text', id: 'aq_ssid5', class: 'ltr', value: cfg.ssid5 || '' })
				]),
				E('div', { class: 'aq-field' }, [
					E('label', {}, 'قناة تردد 2.4G'),
					makeSelect('aq_ch2', ch2Opts, cfg.ch2 || '11')
				]),
				E('div', { class: 'aq-field' }, [
					E('label', {}, 'قوة البث 2.4G'),
					makeSelect('aq_tx2', txOpts, cfg.tx2 || '30')
				]),
				E('div', { class: 'aq-field' }, [
					E('label', {}, 'قناة تردد 5G'),
					makeSelect('aq_ch5', ch5Opts, cfg.ch5 || '44')
				]),
				E('div', { class: 'aq-field' }, [
					E('label', {}, 'قوة البث 5G'),
					makeSelect('aq_tx5', txOpts, cfg.tx5 || '23')
				])
			])
		]);

		panes.net = E('div', { class: 'aq-pane', 'data-pane': 'net' }, [
			E('div', { class: 'aq-grid' }, [
				E('div', { class: 'aq-field' }, [
					E('label', {}, 'عنوان الإدارة (IP)'),
					E('input', { type: 'text', id: 'aq_ip', class: 'ltr', value: cfg.ipaddr || '' }),
					E('span', { class: 'aq-hint' }, 'بعد تغيير الآيبي والحفظ ادخل بالآيبي الجديد.')
				]),
				E('div', { class: 'aq-field' }, [
					E('label', {}, 'قناع الشبكة (Netmask)'),
					makeSelect('aq_mask', maskOpts, cfg.netmask || '255.255.255.0')
				]),
				E('div', { class: 'aq-field' }, [
					E('label', {}, 'رقم الـ VLAN (للواي فاي 2.4G و 5G)'),
					E('input', { type: 'text', id: 'aq_vlan', class: 'ltr', value: cfg.vlan || '' }),
					E('span', { class: 'aq-hint' }, 'يتم إنشاء جسر الـ VLAN وربط الشبكتين تلقائياً دون التأثير على منافذ LAN.')
				])
			])
		]);

		panes.sys = E('div', { class: 'aq-pane', 'data-pane': 'sys' }, [
			E('div', { class: 'aq-grid' }, [
				E('div', { class: 'aq-field' }, [
					E('label', {}, 'اسم الجهاز (Hostname)'),
					E('input', { type: 'text', id: 'aq_host', class: 'ltr', value: cfg.hostname || '' })
				]),
				E('div', { class: 'aq-field' }, [
					E('label', {}, 'كلمة المرور الجديدة (اتركها فارغة لعدم التغيير)'),
					E('input', { type: 'password', id: 'aq_pass', class: 'ltr', placeholder: '••••••••' })
				]),
				E('div', { class: 'aq-field' }, [
					E('label', {}, 'تأكيد كلمة المرور'),
					E('input', { type: 'password', id: 'aq_pass2', class: 'ltr', placeholder: '••••••••' })
				])
			])
		]);

		var rebChk = E('input', { type: 'checkbox', id: 'aq_reb_en' });
		if (cfg.reboot_en === '1') rebChk.checked = true;

		panes.reb = E('div', { class: 'aq-pane', 'data-pane': 'reb' }, [
			E('label', { class: 'aq-check' }, [
				rebChk,
				E('span', {}, 'تفعيل إعادة التشغيل التلقائي المجدول (بدون استهلاك رام عبر Cron)')
			]),
			E('div', { class: 'aq-field', style: 'max-width: 360px;' }, [
				E('label', {}, 'تكرار إعادة التشغيل'),
				makeSelect('aq_reb_int', rebOpts, cfg.reboot_int || '3days')
			])
		]);

		var rstChk = E('input', { type: 'checkbox', id: 'aq_rst_dis' });
		if (cfg.disable_reset === '1') rstChk.checked = true;

		panes.rst = E('div', { class: 'aq-pane', 'data-pane': 'rst' }, [
			E('label', { class: 'aq-check' }, [
				rstChk,
				E('span', {}, 'تعطيل زر الفرمتة الخلفي (Reset) لحماية الأكسس من التصفير بالخطأ أو العبث')
			]),
			E('span', { class: 'aq-hint' }, 'ملاحظة: يظل بإمكانك إعادة التفعيل في أي وقت من هنا، كما يظل الدخول عبر Breed يعمل عند الحاجة.')
		]);

		tabs.forEach(function(t, idx) {
			var btn = E('button', {
				type: 'button',
				class: 'aq-tab' + (idx === 0 ? ' active' : ''),
				click: function() {
					tabBar.querySelectorAll('.aq-tab').forEach(function(b) { b.classList.remove('active'); });
					btn.classList.add('active');
					Object.keys(panes).forEach(function(k) { panes[k].classList.remove('active'); });
					panes[t[0]].classList.add('active');
				}
			}, t[1]);
			tabBar.appendChild(btn);
		});

		var msgBox = E('div', { class: 'aq-msg' });

		var saveBtn = E('button', {
			type: 'button',
			class: 'aq-btn',
			click: function() {
				var p1 = document.getElementById('aq_pass').value;
				var p2 = document.getElementById('aq_pass2').value;
				if (p1 !== p2) {
					msgBox.className = 'aq-msg err';
					msgBox.textContent = 'كلمتا المرور غير متطابقتين!';
					return;
				}
				var newIp = document.getElementById('aq_ip').value.trim();
				var vlan = document.getElementById('aq_vlan').value.trim();
				if (vlan && (!/^\d+$/.test(vlan) || +vlan < 1 || +vlan > 4094)) {
					msgBox.className = 'aq-msg err';
					msgBox.textContent = 'رقم الـ VLAN يجب أن يكون بين 1 و 4094.';
					return;
				}

				saveBtn.disabled = true;
				saveBtn.textContent = 'جاري الحفظ والتطبيق...';
				msgBox.className = 'aq-msg';

				callApply(
					document.getElementById('aq_host').value.trim(),
					newIp,
					document.getElementById('aq_mask').value,
					vlan,
					document.getElementById('aq_ssid2').value.trim(),
					document.getElementById('aq_ch2').value,
					document.getElementById('aq_tx2').value,
					document.getElementById('aq_ssid5').value.trim(),
					document.getElementById('aq_ch5').value,
					document.getElementById('aq_tx5').value,
					p1,
					document.getElementById('aq_reb_en').checked ? '1' : '0',
					document.getElementById('aq_reb_int').value,
					document.getElementById('aq_rst_dis').checked ? '1' : '0'
				).then(function() {
					saveBtn.disabled = false;
					saveBtn.textContent = 'حفظ وتطبيق';
					msgBox.className = 'aq-msg ok';
					if (newIp && newIp !== oldIp) {
						msgBox.innerHTML = 'تم الحفظ بنجاح! جاري تطبيق الآيبي الجديد: <a style="color:#38bdf8;font-weight:700;" href="http://' + newIp + '/cgi-bin/luci/">http://' + newIp + '/cgi-bin/luci/</a>';
					} else {
						msgBox.textContent = 'تم حفظ وتطبيق الإعدادات بنجاح!';
					}
				}).catch(function(err) {
					saveBtn.disabled = false;
					saveBtn.textContent = 'حفظ وتطبيق';
					msgBox.className = 'aq-msg err';
					msgBox.textContent = 'حدث خطأ أثناء الحفظ: ' + (err.message || err);
				});
			}
		}, 'حفظ وتطبيق');

		return E('div', { class: 'aq-wrap cbi-section' }, [
			style,
			E('div', { class: 'aq-header' }, [
				E('h3', { class: 'aq-title' }, 'الإعدادات السريعة — شبكة القناص'),
				E('span', { class: 'aq-sub' }, 'OpenWrt 23.05 Official')
			]),
			tabBar,
			panes.wifi,
			panes.net,
			panes.sys,
			panes.reb,
			panes.rst,
			msgBox,
			E('div', { class: 'aq-actions' }, [ saveBtn ])
		]);
	},

	handleSaveApply: null,
	handleSave: null,
	handleReset: null
});
