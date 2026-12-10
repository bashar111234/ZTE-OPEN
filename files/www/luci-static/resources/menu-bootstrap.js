'use strict';
'require baseclass';
'require ui';
'require rpc';

var callSetLang = rpc.declare({
	object: 'alqanas',
	method: 'set_lang',
	params: ['lang']
});

return baseclass.extend({
	__init__: function() {
		ui.menu.load().then(L.bind(this.render, this));
	},

	render: function(tree) {
		var node = tree, url = '';
		this.renderModeMenu(tree);
		if (L.env.dispatchpath.length >= 3) {
			for (var i = 0; i < 3 && node; i++) {
				node = node.children[L.env.dispatchpath[i]];
				url = url + (url ? '/' : '') + L.env.dispatchpath[i];
			}
			if (node)
				this.renderTabMenu(node, url);
		}
	},

	renderTabMenu: function(tree, url, level) {
		var container = document.querySelector('#tabmenu'),
		    ul = E('ul', { 'class': 'tabs' }),
		    children = ui.menu.getChildren(tree),
		    activeNode = null;

		for (var i = 0; i < children.length; i++) {
			var isActive = (L.env.dispatchpath[3 + (level || 0)] == children[i].name),
			    activeClass = isActive ? ' active' : '',
			    className = 'tabmenu-item-%s %s'.format(children[i].name, activeClass);

			ul.appendChild(E('li', { 'class': className }, [
				E('a', { 'href': L.url(url, children[i].name) }, [ _(children[i].title) ])
			]));

			if (isActive)
				activeNode = children[i];
		}

		if (ul.children.length == 0)
			return E([]);

		container.appendChild(ul);
		container.style.display = '';

		if (activeNode)
			this.renderTabMenu(activeNode, url + '/' + activeNode.name, (level || 0) + 1);

		return ul;
	},

	translateCustomTitle: function(name, title) {
		var isAr = (L.env.lang === 'ar' || document.documentElement.lang === 'ar');
		var mapAr = {
			'status': 'الحالة',
			'system': 'النظام',
			'network': 'الشبكة',
			'features': 'مزايا',
			'snmp': 'SNMP',
			'autoreboot': 'إعادة التشغيل التلقائي',
			'alqanas': 'الإعدادات السريعة',
			'logout': 'خروج'
		};
		var mapEn = {
			'features': 'Features',
			'snmp': 'SNMP',
			'autoreboot': 'Auto Reboot',
			'alqanas': 'Quick Setup'
		};
		if (isAr && mapAr[name]) return mapAr[name];
		if (!isAr && mapEn[name]) return mapEn[name];
		return _(title);
	},

	renderMainMenu: function(tree, url, level) {
		var ul = level ? E('ul', { 'class': 'dropdown-menu' }) : document.querySelector('#topmenu'),
		    children = ui.menu.getChildren(tree);

		if (children.length == 0 || level > 1)
			return E([]);

		for (var i = 0; i < children.length; i++) {
			var child = children[i];

			if (!level && child.name === 'logout') {
				ul.appendChild(this.renderLangMenu());
			}

			var submenu = this.renderMainMenu(child, url + '/' + child.name, (level || 0) + 1),
			    subclass = (!level && submenu.firstElementChild) ? 'dropdown' : null,
			    linkclass = (!level && submenu.firstElementChild) ? 'menu' : null,
			    linkurl = submenu.firstElementChild ? '#' : L.url(url, child.name);

			var li = E('li', { 'class': subclass }, [
				E('a', { 'class': linkclass, 'href': linkurl }, [
					this.translateCustomTitle(child.name, child.title)
				]),
				submenu
			]);

			ul.appendChild(li);
		}

		ul.style.display = '';
		return ul;
	},

	renderLangMenu: function() {
		var isAr = (L.env.lang === 'ar' || document.documentElement.lang === 'ar');
		var switchLang = function(lang, ev) {
			ev.preventDefault();
			callSetLang(lang).then(function() {
				window.location.reload();
			});
		};

		return E('li', { 'class': 'dropdown' }, [
			E('a', { 'class': 'menu', 'href': '#' }, [ isAr ? 'اللغة' : 'Language' ]),
			E('ul', { 'class': 'dropdown-menu' }, [
				E('li', {}, [
					E('a', { 'href': '#', 'click': L.bind(switchLang, this, 'ar') }, [
						isAr ? '✓ العربية' : 'العربية'
					])
				]),
				E('li', {}, [
					E('a', { 'href': '#', 'click': L.bind(switchLang, this, 'en') }, [
						!isAr ? '✓ English' : 'English'
					])
				])
			])
		]);
	},

	renderModeMenu: function(tree) {
		var ul = document.querySelector('#modemenu'),
		    children = ui.menu.getChildren(tree);

		for (var i = 0; i < children.length; i++) {
			var isActive = (L.env.requestpath.length ? children[i].name == L.env.requestpath[0] : i == 0);
			ul.appendChild(E('li', { 'class': isActive ? 'active' : null }, [
				E('a', { 'href': L.url(children[i].name) }, [ _(children[i].title) ])
			]));
			if (isActive)
				this.renderMainMenu(children[i], children[i].name);
		}

		if (ul.children.length > 1)
			ul.style.display = '';
	}
});
