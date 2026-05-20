if (typeof CSS === 'undefined' || !CSS.escape) { CSS = { escape: function(s) { return String(s).replace(/[!"#$%&'()*+,.\/:;<=>?@[\\\]^`{|}~]/g, '\\$&'); } }; }
var _acData = null;
var _acSelected = null;
var _acLogos = {};
var _acCurrentConfig = null;
var _acCurrentAccounts = {};
var _acActiveAccountTab = null;
var _acSchemas = {};
var _acLang = (navigator.language || '').startsWith('zh') ? 'zh' : 'en';

function _acT(obj) {
    if (!obj) return '';
    if (typeof obj === 'string') return obj;
    return obj[_acLang] || obj.en || obj.zh || Object.values(obj)[0] || '';
}

function _acHeaders() {
    return { 'Authorization': 'Bearer ' + (localStorage.getItem('__ep_tk__') || '') };
}

async function loadAdapterConfigView() {
    await acLoadData();
}

async function acLoadData() {
    try {
        var logoResp = await fetch('/Dashboard/api/adapter-logos', { headers: _acHeaders() });
        var logoData = await logoResp.json();
        _acLogos = logoData.logos || {};
    } catch (e) {}

    try {
        var resp = await fetch('/AdapterConfig/api/schema', { headers: _acHeaders() });
        var data = await resp.json();
        if (data.error) { console.error('acLoadData:', data.error); return; }
        _acData = data.adapters || [];
        _acSchemas = data.schemas || {};
        acRenderAdapterList();
    } catch (e) {
        console.error('acLoadData error:', e);
    }
}

function acGetLogo(name) {
    if (!name) return null;
    var nl = name.toLowerCase();
    var best = null;
    for (var k in _acLogos) {
        if (nl.indexOf(k.toLowerCase()) !== -1 && (!best || k.length > best.length)) {
            best = k;
        }
    }
    return best ? _acLogos[best] : null;
}

function acRenderAdapterList() {
    var el = document.getElementById('acAdapterList');
    if (!el) return;
    el.innerHTML = '';

    if (!_acData || !_acData.length) {
        el.innerHTML = '<div style="color:var(--tx-t);font-size:13px;padding:12px">No adapters found</div>';
        return;
    }

    var sorted = _acData.slice().sort(function(a, b) {
        var an = a.schema ? _acT(a.schema.name) : a.platform;
        var bn = b.schema ? _acT(b.schema.name) : b.platform;
        return an.localeCompare(bn);
    });

    for (var i = 0; i < sorted.length; i++) {
        var item = sorted[i];
        var card = document.createElement('div');
        card.className = 'ac-card' + (_acSelected === item.platform ? ' ac-selected' : '');
        card.setAttribute('data-platform', item.platform);
        card.onclick = (function(p) { return function() { acSelectAdapter(p); }; })(item.platform);

        var logoUrl = acGetLogo(item.platform);
        var logoHtml = '';
        if (logoUrl) {
            logoHtml = '<img class="ac-card-logo" src="' + logoUrl + '" alt="">';
        } else {
            var ch = (item.platform || '?')[0].toUpperCase();
            logoHtml = '<div class="ac-card-logo-placeholder">' + ch + '</div>';
        }

        var statusClass = item.running ? 'running' : (item.enabled ? 'enabled' : 'disabled');
        var statusText = item.running ? 'Running' : (item.enabled ? 'Enabled' : 'Disabled');
        var name = item.schema ? _acT(item.schema.name) : item.platform;

        card.innerHTML = logoHtml +
            '<div class="ac-card-info">' +
                '<div class="ac-card-name">' + acEscapeHtml(name) + '</div>' +
                '<div class="ac-card-status"><span class="ac-status-dot ' + statusClass + '"></span>' + statusText + '</div>' +
            '</div>';

        el.appendChild(card);
    }
}

async function acSelectAdapter(platform) {
    _acSelected = platform;
    _acActiveAccountTab = null;
    _acCurrentAccounts = {};

    var cards = document.querySelectorAll('.ac-card');
    for (var i = 0; i < cards.length; i++) {
        cards[i].classList.toggle('ac-selected', cards[i].getAttribute('data-platform') === platform);
    }

    document.getElementById('acPlaceholder').style.display = 'none';
    document.getElementById('acFormPanel').style.display = 'block';

    try {
        var resp = await fetch('/AdapterConfig/api/config/' + encodeURIComponent(platform), { headers: _acHeaders() });
        var data = await resp.json();
        if (data.error) { console.error('acSelectAdapter:', data.error); return; }
        _acCurrentConfig = data.config || {};
        var schema = data.schema;
        var schemaKey = data.schema_key;

        if (schema) {
            acRenderAdapterHeader(schema, data.platform, _acData);
            acRenderForm(schema, _acCurrentConfig);
        } else {
            acRenderAdapterHeader(null, data.platform, _acData);
            acRenderGenericEditor(_acCurrentConfig);
        }

        var restartBtn = document.getElementById('acRestartBtn');
        if (restartBtn) {
            var adapterInfo = null;
            for (var i = 0; i < _acData.length; i++) {
                if (_acData[i].platform === platform) { adapterInfo = _acData[i]; break; }
            }
            restartBtn.style.display = (adapterInfo && adapterInfo.registered) ? '' : 'none';
        }
    } catch (e) {
        console.error('acSelectAdapter error:', e);
    }
}

function acRenderAdapterHeader(schema, platform, adapters) {
    var el = document.getElementById('acAdapterHeader');
    if (!el) return;

    var info = null;
    for (var i = 0; i < adapters.length; i++) {
        if (adapters[i].platform === platform) { info = adapters[i]; break; }
    }

    var name = schema ? _acT(schema.name) : platform;
    var logoUrl = acGetLogo(platform);
    var logoHtml = '';
    if (logoUrl) {
        logoHtml = '<img class="ac-header-logo" src="' + logoUrl + '" alt="">';
    } else {
        var ch = (platform || '?')[0].toUpperCase();
        logoHtml = '<div class="ac-header-logo-placeholder">' + ch + '</div>';
    }

    var statusHtml = '';
    if (info) {
        var sc = info.running ? 'running' : (info.enabled ? 'enabled' : 'disabled');
        var st = info.running ? 'Running' : (info.enabled ? 'Enabled' : 'Disabled');
        statusHtml = '<span class="ac-header-status"><span class="ac-status-dot ' + sc + '"></span> ' + st + '</span>';
    }

    el.innerHTML = logoHtml +
        '<div class="ac-header-name">' + acEscapeHtml(name) + '</div>' +
        statusHtml;
}

function acRenderForm(schema, config) {
    var tabsEl = document.getElementById('acAccountTabs');
    var fieldsEl = document.getElementById('acFormFields');
    var genericEl = document.getElementById('acGenericEditor');
    tabsEl.style.display = 'none';
    genericEl.style.display = 'none';
    fieldsEl.style.display = 'block';

    if (schema.type === 'flat') {
        _acRenderFlatForm(schema, config);
    } else if (schema.type === 'multi_account') {
        _acRenderMultiAccountForm(schema, config);
    } else {
        acRenderGenericEditor(config);
    }
}

function _acRenderFlatForm(schema, config) {
    var fieldsEl = document.getElementById('acFormFields');
    var html = '';

    if (schema.fields && schema.fields.length) {
        html += '<div class="ac-section-title">' + acEscapeHtml(_acT({zh: '基础设置', en: 'Basic Settings'})) + '</div>';
        for (var i = 0; i < schema.fields.length; i++) {
            html += _acRenderFieldRow(schema.fields[i], config[schema.fields[i].key]);
        }
    }

    if (schema.groups) {
        for (var gk in schema.groups) {
            var group = schema.groups[gk];
            html += '<div class="ac-section-title">' + acEscapeHtml(_acT(group.label || gk)) + '</div>';
            var subConfig = config[gk] || {};
            for (var j = 0; j < group.fields.length; j++) {
                html += _acRenderFieldRow(group.fields[j], subConfig[group.fields[j].key], gk);
            }
        }
    }

    fieldsEl.innerHTML = html;
}

function _acRenderMultiAccountForm(schema, config) {
    var tabsEl = document.getElementById('acAccountTabs');
    var fieldsEl = document.getElementById('acFormFields');
    tabsEl.style.display = 'flex';

    var accountsKey = schema.accounts_key || 'accounts';
    var accounts = config[accountsKey] || {};
    _acCurrentAccounts = JSON.parse(JSON.stringify(accounts));
    _acCurrentConfig = JSON.parse(JSON.stringify(config));

    var globalConfig = {};
    for (var k in config) {
        if (k !== accountsKey) globalConfig[k] = config[k];
    }

    var tabsHtml = '';
    var accountNames = Object.keys(_acCurrentAccounts);
    for (var i = 0; i < accountNames.length; i++) {
        var isActive = (!_acActiveAccountTab && i === 0) || _acActiveAccountTab === accountNames[i];
        tabsHtml += '<div class="ac-tab' + (isActive ? ' ac-tab-active' : '') + '" data-acct="' + acEscapeAttr(accountNames[i]) + '" onclick="acSwitchAccountTab(\'' + acEscapeAttr(accountNames[i]) + '\')">' +
            acEscapeHtml(accountNames[i]) +
            '<button class="ac-tab-del" onclick="event.stopPropagation();acRemoveAccount(\'' + acEscapeAttr(accountNames[i]) + '\')" title="Remove">&times;</button>' +
            '</div>';
    }
    if (!_acActiveAccountTab && accountNames.length > 0) _acActiveAccountTab = accountNames[0];

    tabsHtml += '<div class="ac-tab-add" onclick="acAddAccount()">' + acEscapeHtml(_acT({zh: '+ 添加', en: '+ Add'})) + '</div>';
    tabsHtml += '<div class="ac-tab' + (_acActiveAccountTab === '__global__' ? ' ac-tab-active' : '') + '" data-acct="__global__" onclick="acSwitchAccountTab(\'__global__\')">' + acEscapeHtml(_acT({zh: '全局设置', en: 'Global'})) + '</div>';
    tabsEl.innerHTML = tabsHtml;

    if (_acActiveAccountTab === '__global__' || accountNames.length === 0) {
        _acRenderGlobalFields(schema, globalConfig);
    } else if (_acActiveAccountTab && _acCurrentAccounts[_acActiveAccountTab]) {
        var acctConfig = _acCurrentAccounts[_acActiveAccountTab];
        _acRenderAccountFields(schema, acctConfig);
    } else {
        fieldsEl.innerHTML = '<div style="color:var(--tx-t);padding:20px;text-align:center">' +
            acEscapeHtml(_acT({zh: '选择一个账号或添加新账号', en: 'Select or add an account'})) + '</div>';
    }
}

function _acRenderGlobalFields(schema, globalConfig) {
    var fieldsEl = document.getElementById('acFormFields');
    if (!schema.global_fields || !schema.global_fields.length) {
        fieldsEl.innerHTML = '<div style="color:var(--tx-t);text-align:center;padding:20px">' +
            acEscapeHtml(_acT({zh: '无全局设置', en: 'No global settings'})) + '</div>';
        return;
    }
    var html = '<div class="ac-section-title">' + acEscapeHtml(_acT({zh: '全局设置', en: 'Global Settings'})) + '</div>';
    for (var i = 0; i < schema.global_fields.length; i++) {
        html += _acRenderFieldRow(schema.global_fields[i], globalConfig[schema.global_fields[i].key], '__global__');
    }
    fieldsEl.innerHTML = html;
}

function _acRenderAccountFields(schema, acctConfig) {
    var fieldsEl = document.getElementById('acFormFields');
    var fields = schema.account_template || [];
    var html = '<div class="ac-section-title">' + acEscapeHtml(_acT(schema.account_label || {zh: '账号', en: 'Account'})) + ': ' + acEscapeHtml(_acActiveAccountTab) + '</div>';
    for (var i = 0; i < fields.length; i++) {
        if (fields[i].key === 'name') continue;
        html += _acRenderFieldRow(fields[i], acctConfig[fields[i].key]);
    }
    fieldsEl.innerHTML = html;
}

function _acRenderFieldRow(field, value, groupPrefix) {
    var required = field.required ? '<span class="ac-form-required">*</span>' : '';
    var label = acEscapeHtml(_acT(field.label || field.key));
    var hint = field.description ? '<div class="ac-form-hint">' + acEscapeHtml(_acT(field.description)) + '</div>' : '';
    var dataAttr = ' data-key="' + acEscapeAttr(field.key) + '"';
    if (groupPrefix) dataAttr += ' data-group="' + acEscapeAttr(groupPrefix) + '"';

    if (field.type === 'boolean') {
        var checked = value === true || value === 'true' ? ' checked' : '';
        return '<div class="ac-form-row"' + dataAttr + '>' +
            '<div class="ac-form-label">' + label + required + '</div>' +
            '<div class="ac-switch-wrap">' +
                '<label class="ac-switch"><input type="checkbox"' + checked + ' data-field-type="boolean"><span class="ac-switch-slider"></span></label>' +
            '</div></div>';
    }

    if (field.type === 'select') {
        var opts = field.options || [];
        var defVal = field.default || '';
        var currentVal = (value !== undefined && value !== null) ? String(value) : String(defVal);
        var optsHtml = '';
        for (var i = 0; i < opts.length; i++) {
            optsHtml += '<option value="' + acEscapeAttr(opts[i]) + '"' + (opts[i] === currentVal ? ' selected' : '') + '>' + acEscapeHtml(opts[i]) + '</option>';
        }
        return '<div class="ac-form-row"' + dataAttr + '>' +
            '<div class="ac-form-label">' + label + required + '</div>' +
            '<div class="ac-form-input-wrap">' +
                '<select class="ac-select" data-field-type="select">' + optsHtml + '</select>' +
            '</div></div>' + hint;
    }

    var inputType = 'text';
    if (field.type === 'password') inputType = 'password';
    else if (field.type === 'url') inputType = 'text';
    else if (field.type === 'number') inputType = 'number';

    var displayVal = (value !== undefined && value !== null) ? String(value) : (field.default !== undefined ? String(field.default) : '');
    var toggleBtn = '';
    if (field.type === 'password') {
        toggleBtn = '<button class="ac-toggle-password" onclick="acTogglePw(this)" title="Show/Hide">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="14" height="14"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg></button>';
    }

    return '<div class="ac-form-row"' + dataAttr + '>' +
        '<div class="ac-form-label">' + label + required + '</div>' +
        '<div class="ac-form-input-wrap">' +
            '<input class="ac-input" type="' + inputType + '" value="' + acEscapeAttr(displayVal) + '" data-field-type="' + field.type + '"' +
            (field.type === 'number' ? ' step="any"' : '') + '>' +
            toggleBtn +
        '</div></div>' + hint;
}

function acRenderGenericEditor(config) {
    document.getElementById('acFormFields').style.display = 'none';
    document.getElementById('acAccountTabs').style.display = 'none';
    document.getElementById('acGenericEditor').style.display = 'block';
    document.getElementById('acGenericJson').value = JSON.stringify(config || {}, null, 2);
}

function acTogglePw(btn) {
    var input = btn.parentElement.querySelector('.ac-input');
    if (!input) return;
    if (input.type === 'password') {
        input.type = 'text';
    } else {
        input.type = 'password';
    }
}

function acSwitchAccountTab(name) {
    _acCollectCurrentAccountData();
    _acActiveAccountTab = name;
    if (!_acData) return;
    for (var i = 0; i < _acData.length; i++) {
        if (_acData[i].platform === _acSelected && _acData[i].schema) {
            _acRenderMultiAccountForm(_acData[i].schema, _acCurrentConfig);
            break;
        }
    }
}

function acAddAccount() {
    var name = prompt('Account name:');
    if (!name || !name.trim()) return;
    name = name.trim();
    if (_acCurrentAccounts[name]) { alert('Account already exists'); return; }
    _acCollectCurrentAccountData();
    _acCurrentAccounts[name] = { enabled: true };
    _acActiveAccountTab = name;
    var accountsKey = 'accounts';
    for (var i = 0; i < _acData.length; i++) {
        if (_acData[i].platform === _acSelected && _acData[i].schema) {
            accountsKey = _acData[i].schema.accounts_key || 'accounts';
            break;
        }
    }
    _acCurrentConfig[accountsKey] = JSON.parse(JSON.stringify(_acCurrentAccounts));
    for (var i = 0; i < _acData.length; i++) {
        if (_acData[i].platform === _acSelected && _acData[i].schema) {
            _acRenderMultiAccountForm(_acData[i].schema, _acCurrentConfig);
            break;
        }
    }
}

function acRemoveAccount(name) {
    if (!confirm('Remove account "' + name + '"?')) return;
    delete _acCurrentAccounts[name];
    if (_acActiveAccountTab === name) _acActiveAccountTab = null;
    var accountsKey = 'accounts';
    for (var i = 0; i < _acData.length; i++) {
        if (_acData[i].platform === _acSelected && _acData[i].schema) {
            accountsKey = _acData[i].schema.accounts_key || 'accounts';
            break;
        }
    }
    _acCurrentConfig[accountsKey] = JSON.parse(JSON.stringify(_acCurrentAccounts));
    for (var i = 0; i < _acData.length; i++) {
        if (_acData[i].platform === _acSelected && _acData[i].schema) {
            _acRenderMultiAccountForm(_acData[i].schema, _acCurrentConfig);
            break;
        }
    }
}

function _acCollectCurrentAccountData() {
    if (!_acSelected) return;
    var schema = null;
    for (var i = 0; i < _acData.length; i++) {
        if (_acData[i].platform === _acSelected) { schema = _acData[i].schema; break; }
    }
    if (!schema || schema.type !== 'multi_account') return;

    var accountsKey = schema.accounts_key || 'accounts';
    if (_acActiveAccountTab === '__global__') {
        var globalFields = schema.global_fields || [];
        for (var i = 0; i < globalFields.length; i++) {
            var val = _acGetFieldValue(globalFields[i], '__global__');
            _acCurrentConfig[globalFields[i].key] = val;
        }
    } else if (_acActiveAccountTab && _acCurrentAccounts[_acActiveAccountTab]) {
        var fields = schema.account_template || [];
        for (var i = 0; i < fields.length; i++) {
            if (fields[i].key === 'name') continue;
            var val = _acGetFieldValue(fields[i]);
            _acCurrentAccounts[_acActiveAccountTab][fields[i].key] = val;
        }
        _acCurrentConfig[accountsKey] = JSON.parse(JSON.stringify(_acCurrentAccounts));
    }
}

function _acCollectAllFormData() {
    if (!_acSelected) return {};
    var schema = null;
    for (var i = 0; i < _acData.length; i++) {
        if (_acData[i].platform === _acSelected) { schema = _acData[i].schema; break; }
    }

    if (!schema) {
        var editor = document.getElementById('acGenericJson');
        try { return JSON.parse(editor.value); } catch (e) { return null; }
    }

    if (schema.type === 'flat') {
        var result = JSON.parse(JSON.stringify(_acCurrentConfig || {}));
        if (schema.fields) {
            for (var i = 0; i < schema.fields.length; i++) {
                result[schema.fields[i].key] = _acGetFieldValue(schema.fields[i]);
            }
        }
        if (schema.groups) {
            for (var gk in schema.groups) {
                result[gk] = result[gk] || {};
                var gfields = schema.groups[gk].fields;
                for (var j = 0; j < gfields.length; j++) {
                    result[gk][gfields[j].key] = _acGetFieldValue(gfields[j], gk);
                }
            }
        }
        return result;
    }

    if (schema.type === 'multi_account') {
        _acCollectCurrentAccountData();
        return JSON.parse(JSON.stringify(_acCurrentConfig || {}));
    }

    return _acCurrentConfig || {};
}

function _acGetFieldValue(field, groupPrefix) {
    var key = field.key;
    var rows = document.querySelectorAll('.ac-form-row[data-key="' + CSS.escape(key) + '"]');
    var row = null;
    for (var i = 0; i < rows.length; i++) {
        var rg = rows[i].getAttribute('data-group') || '';
        if (groupPrefix === '__global__' && rg === '__global__') { row = rows[i]; break; }
        else if (groupPrefix && rg === groupPrefix) { row = rows[i]; break; }
        else if (!groupPrefix && !rg) { row = rows[i]; break; }
    }
    if (!row) return field.default;

    if (field.type === 'boolean') {
        var cb = row.querySelector('input[type="checkbox"]');
        return cb ? cb.checked : (field.default || false);
    }

    var input = row.querySelector('.ac-input, .ac-select');
    if (!input) return field.default;
    var val = input.value;

    if (field.type === 'number') {
        var num = Number(val);
        return isNaN(num) ? (field.default || 0) : num;
    }

    return val;
}

async function acSaveConfig() {
    if (!_acSelected) return;
    var config = _acCollectAllFormData();
    if (config === null) {
        acToast('Invalid JSON', 'er');
        return;
    }

    var btn = document.getElementById('acSaveBtn');
    btn.classList.add('ac-btn-loading');

    try {
        var resp = await fetch('/AdapterConfig/api/config/' + encodeURIComponent(_acSelected), {
            method: 'PUT',
            headers: Object.assign({}, _acHeaders(), { 'Content-Type': 'application/json' }),
            body: JSON.stringify({ config: config }),
        });
        var data = await resp.json();
        btn.classList.remove('ac-btn-loading');

        if (data.success) {
            _acCurrentConfig = config;
            acToast(_acT({zh: '配置已保存', en: 'Config saved'}), 'ok');
            acPromptRestart();
        } else {
            acToast(data.error || 'Save failed', 'er');
        }
    } catch (e) {
        btn.classList.remove('ac-btn-loading');
        acToast('Network error: ' + e.message, 'er');
    }
}

function acPromptRestart() {
    var info = null;
    for (var i = 0; i < _acData.length; i++) {
        if (_acData[i].platform === _acSelected) { info = _acData[i]; break; }
    }
    if (!info || !info.registered) return;

    var name = info.schema ? _acT(info.schema.name) : info.platform;
    var overlay = document.createElement('div');
    overlay.className = 'ac-modal-overlay';
    overlay.innerHTML = '<div class="ac-modal">' +
        '<div class="ac-modal-title">' + acEscapeHtml(_acT({zh: '配置已保存', en: 'Config Saved'})) + '</div>' +
        '<div class="ac-modal-body">' +
            acEscapeHtml(_acT({zh: '需要重启', en: 'Restart '})) + acEscapeHtml(name) +
            acEscapeHtml(_acT({zh: ' 适配器才能使配置生效。', en: ' adapter to apply changes.'})) +
        '</div>' +
        '<div class="ac-modal-actions">' +
            '<button class="btn btn-secondary" onclick="this.closest(\'.ac-modal-overlay\').remove()">' +
                acEscapeHtml(_acT({zh: '稍后重启', en: 'Later'})) +
            '</button>' +
            '<button class="btn btn-primary" onclick="acRestartAdapter();this.closest(\'.ac-modal-overlay\').remove()">' +
                acEscapeHtml(_acT({zh: '立即重启', en: 'Restart Now'})) +
            '</button>' +
        '</div>' +
    '</div>';
    document.body.appendChild(overlay);
}

async function acRestartAdapter() {
    if (!_acSelected) return;
    var btn = document.getElementById('acRestartBtn');
    if (btn) btn.classList.add('ac-btn-loading');

    try {
        var resp = await fetch('/AdapterConfig/api/restart/' + encodeURIComponent(_acSelected), {
            method: 'POST',
            headers: _acHeaders(),
        });
        var data = await resp.json();
        if (btn) btn.classList.remove('ac-btn-loading');

        if (data.success) {
            acToast(_acT({zh: '适配器已重启', en: 'Adapter restarted'}), 'ok');
            await acLoadData();
            if (_acSelected) await acSelectAdapter(_acSelected);
        } else {
            acToast(data.error || 'Restart failed', 'er');
        }
    } catch (e) {
        if (btn) btn.classList.remove('ac-btn-loading');
        acToast('Network error: ' + e.message, 'er');
    }
}

function acToast(msg, type) {
    var toast = document.createElement('div');
    toast.className = 'ac-toast ac-toast-' + (type || 'ok');
    toast.textContent = msg;
    document.body.appendChild(toast);
    setTimeout(function() { toast.remove(); }, 3000);
}

function acEscapeHtml(str) {
    if (!str) return '';
    return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function acEscapeAttr(str) {
    if (!str) return '';
    return String(str).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/'/g, '&#39;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
