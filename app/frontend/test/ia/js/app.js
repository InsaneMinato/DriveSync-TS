import { api, formatBytes, formatDate, mimeOf, categoryOf, base64ToBlob, base64ToText } from './api.js';
import { icon, logo } from './icons.js';

const app = document.getElementById('app');
const modalRoot = document.getElementById('modal-root');
const toastsEl = document.getElementById('toasts');

const state = {
    user: null,
    view: 'auth', // 'auth' | 'drive'
    authMode: 'login',
    authForm: { username: '', email: '', password: '' },
    path: [{ id: null, name: 'Mon Drive' }], // id = node id of the folder (null = root)
    folders: [], // { kind:'folder', id (folder id), nodeId, name }
    files: [],   // { kind:'file', id, name, size, createdAt }
    loading: false,
    loadError: null,
    viewMode: localStorage.getItem('drivesync:viewMode') || 'grid',
    sort: 'name-asc',
    search: '',
};

/* ================= utils ================= */

function esc(s) {
    return String(s ?? '').replace(/[&<>"']/g, (c) => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    }[c]));
}

function el(html) {
    const t = document.createElement('template');
    t.innerHTML = html.trim();
    return t.content.firstElementChild;
}

function currentFolder() {
    return state.path[state.path.length - 1];
}

function currentParentId() {
    return currentFolder().id;
}

function initials(s) {
    return (s || '?').trim().slice(0, 2).toUpperCase();
}

function toast(message, type = 'info', ms = 3200) {
    const ic = type === 'error' ? icon('alert', 17) : type === 'success' ? icon('check', 17) : icon('sync', 17);
    const t = el(`<div class="toast ${type}"><span class="toast-ic">${ic}</span><span>${esc(message)}</span></div>`);
    toastsEl.appendChild(t);
    setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 320); }, ms);
    return t;
}

function handleError(err, fallback = 'Une erreur est survenue') {
    if (err && err.status === 401) {
        forceLogout('Session expirée, veuillez vous reconnecter.');
        return;
    }
    toast((err && err.message) || fallback, 'error');
}

function forceLogout(message) {
    localStorage.removeItem('drivesync:user');
    state.user = null;
    state.view = 'auth';
    closeModal();
    render();
    if (message) toast(message, 'error');
}

/* ================= modal system ================= */

let modalState = null;

function openModal({ title, bodyHTML = '', buttons = [], wide = false, onClose }) {
    closeModal();
    const overlay = el(`
        <div class="modal-overlay">
            <div class="modal${wide ? ' modal-wide' : ''}" role="dialog" aria-modal="true">
                <div class="modal-head">
                    <h3 class="modal-title">${esc(title)}</h3>
                    <button class="icon-btn" data-close title="Fermer">${icon('x', 17)}</button>
                </div>
                <div class="modal-body">${bodyHTML}</div>
                ${buttons.length ? `<div class="modal-actions">${buttons.map((b, i) =>
                    `<button class="btn ${b.kind === 'danger' ? 'btn-danger' : b.kind === 'primary' ? 'btn-primary' : 'btn-ghost'}" data-btn="${i}">${esc(b.label)}</button>`
                ).join('')}</div>` : ''}
            </div>
        </div>`);
    modalRoot.appendChild(overlay);

    const close = () => {
        overlay.remove();
        if (modalState && modalState.overlay === overlay) {
            modalState.onClose?.();
            modalState = null;
        }
    };
    modalState = { overlay, close, onClose };

    overlay.addEventListener('click', (e) => {
        if (e.target === overlay || e.target.closest('[data-close]')) close();
    });

    buttons.forEach((b, i) => {
        const btn = overlay.querySelector(`[data-btn="${i}"]`);
        btn.addEventListener('click', async () => {
            if (btn.disabled) return;
            btn.disabled = true;
            if (b.loading) btn.classList.add('btn-loading');
            let ok = true;
            try { await b.onClick(close, overlay); }
            catch (err) { ok = false; if (!err.silent) handleError(err); }
            btn.disabled = false;
            btn.classList.remove('btn-loading');
            if (ok && !b.keepOpen) close();
        });
    });

    return { close, overlay };
}

function closeModal() {
    if (modalState) modalState.close();
}

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modalState) modalState.close();
});

function promptModal({ title, label, value = '', placeholder = '', submitLabel = 'Valider', onSubmit }) {
    const m = openModal({
        title,
        bodyHTML: `
            ${label ? `<label class="field-label" for="pm-input">${esc(label)}</label>` : ''}
            <input class="input" id="pm-input" value="${esc(value)}" placeholder="${esc(placeholder)}" autocomplete="off" spellcheck="false">
            <div class="form-error" id="pm-error" hidden style="margin: 10px 0 0"></div>`,
        buttons: [
            { label: 'Annuler', kind: 'ghost' },
            {
                label: submitLabel, kind: 'primary', loading: true,
                onClick: async (close, overlay) => {
                    const input = overlay.querySelector('#pm-input');
                    const errBox = overlay.querySelector('#pm-error');
                    const v = input.value.trim();
                    const fail = (msg) => {
                        errBox.textContent = msg;
                        errBox.hidden = false;
                        const e = new Error(msg);
                        e.silent = true;
                        throw e;
                    };
                    if (!v) fail('Ce champ est requis');
                    try { await onSubmit(v); }
                    catch (err) {
                        if (err.status === 401) { handleError(err); throw err; }
                        fail(err.message || 'Une erreur est survenue');
                    }
                },
            },
        ],
    });
    const input = m.overlay.querySelector('#pm-input');
    input.focus();
    input.select();
    input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            m.overlay.querySelector('[data-btn="1"]').click();
        }
    });
    return m;
}

function confirmModal({ title, message, dangerLabel = 'Supprimer', onConfirm }) {
    return openModal({
        title,
        bodyHTML: `<p class="modal-text">${esc(message)}</p>`,
        buttons: [
            { label: 'Annuler', kind: 'ghost' },
            { label: dangerLabel, kind: 'danger', loading: true, onClick: async () => { await onConfirm(); } },
        ],
    });
}

/* ================= auth ================= */

function renderAuth() {
    const f = state.authForm;
    const isLogin = state.authMode === 'login';
    app.innerHTML = `
    <div class="auth-screen">
        <div class="auth-card">
            <div class="auth-logo">${logo(46)}</div>
            <h1 class="auth-title">${isLogin ? 'Bon retour !' : 'Créez votre compte'}</h1>
            <p class="auth-sub">${isLogin ? 'Connectez-vous pour retrouver vos fichiers.' : 'Quelques secondes suffisent pour commencer.'}</p>
            <div class="tabs" role="tablist">
                <button class="tab ${isLogin ? 'active' : ''}" data-mode="login" role="tab">Connexion</button>
                <button class="tab ${!isLogin ? 'active' : ''}" data-mode="register" role="tab">Inscription</button>
            </div>
            <form id="auth-form" novalidate>
                ${isLogin ? '' : `
                <div class="field">
                    <label class="field-label" for="f-username">Nom d'utilisateur</label>
                    <input class="input" id="f-username" type="text" value="${esc(f.username)}" placeholder="johndoe" autocomplete="username" maxlength="30">
                </div>`}
                <div class="field">
                    <label class="field-label" for="f-email">Adresse e-mail</label>
                    <input class="input" id="f-email" type="email" value="${esc(f.email)}" placeholder="vous@exemple.com" autocomplete="email">
                </div>
                <div class="field">
                    <label class="field-label" for="f-password">Mot de passe</label>
                    <div class="input-wrap">
                        <input class="input" id="f-password" type="password" value="${esc(f.password)}" placeholder="${isLogin ? 'Votre mot de passe' : '8 caractères minimum'}" autocomplete="${isLogin ? 'current-password' : 'new-password'}">
                        <button type="button" class="input-eye" id="eye" title="Afficher le mot de passe">${icon('eye', 18)}</button>
                    </div>
                </div>
                <div class="form-error" id="form-error" hidden></div>
                <button class="btn btn-primary btn-block btn-lg" id="auth-submit" type="submit">${isLogin ? 'Se connecter' : "S'inscrire"}</button>
            </form>
            <p class="auth-foot">${isLogin ? "Pas encore de compte ?" : 'Déjà un compte ?'}
                <button type="button" class="link" id="switch-mode">${isLogin ? "S'inscrire" : 'Se connecter'}</button>
            </p>
        </div>
        <p class="auth-bg-note">DriveSync · Vos fichiers, synchronisés en toute sécurité</p>
    </div>`;

    const saveForm = () => {
        const g = (id) => app.querySelector(id)?.value ?? '';
        state.authForm.username = g('#f-username');
        state.authForm.email = g('#f-email');
        state.authForm.password = g('#f-password');
    };

    app.querySelectorAll('.tab').forEach((t) => t.addEventListener('click', () => {
        saveForm();
        state.authMode = t.dataset.mode;
        renderAuth();
    }));
    app.querySelector('#switch-mode').addEventListener('click', () => {
        saveForm();
        state.authMode = isLogin ? 'register' : 'login';
        renderAuth();
    });

    const pw = app.querySelector('#f-password');
    const eye = app.querySelector('#eye');
    eye.addEventListener('click', () => {
        const show = pw.type === 'password';
        pw.type = show ? 'text' : 'password';
        eye.innerHTML = icon(show ? 'eyeOff' : 'eye', 18);
        eye.title = show ? 'Masquer le mot de passe' : 'Afficher le mot de passe';
    });

    app.querySelector('#auth-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        saveForm();
        const { username, email, password } = state.authForm;
        const errBox = app.querySelector('#form-error');
        const showErr = (msg) => { errBox.textContent = msg; errBox.hidden = false; };
        errBox.hidden = true;

        const mail = email.trim();
        if (!isLogin && (username.trim().length < 3 || username.trim().length > 30)) {
            return showErr("Nom d'utilisateur : 3 caractères minimum");
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) return showErr('Email invalide');
        if (!isLogin && password.length < 8) return showErr('Mot de passe : 8 caractères minimum');
        if (isLogin && !password) return showErr('Mot de passe requis');

        const btn = app.querySelector('#auth-submit');
        btn.disabled = true;
        btn.classList.add('btn-loading');
        try {
            let user;
            if (isLogin) {
                user = await api.login(mail, password);
            } else {
                await api.register(username.trim(), mail, password);
                user = await api.login(mail, password); // register does not set the cookie
            }
            localStorage.setItem('drivesync:user', JSON.stringify(user));
            state.user = user;
            state.view = 'drive';
            state.path = [{ id: null, name: 'Mon Drive' }];
            state.search = '';
            render();
        } catch (err) {
            showErr(err.message || 'Une erreur est survenue');
        } finally {
            const b = app.querySelector('#auth-submit');
            if (b) { b.disabled = false; b.classList.remove('btn-loading'); }
        }
    });
}

async function logout() {
    try { await api.logout(); } catch { /* ignore */ }
    forceLogout();
}

/* ================= drive shell ================= */

function renderDrive() {
    if (!state.user) return renderAuth();
    app.innerHTML = `
    <div class="app-shell">
        <aside class="sidebar">
            <div class="logo">${logo(34)}<span class="logo-name">DriveSync</span></div>
            <div class="sidebar-actions">
                <button class="btn btn-primary btn-block" id="btn-upload" title="Envoyer un fichier">${icon('upload', 17)}<span>Nouveau fichier</span></button>
                <button class="btn btn-soft btn-block" id="btn-new-folder" title="Créer un dossier">${icon('plus', 17)}<span>Nouveau dossier</span></button>
            </div>
            <nav class="side-nav">
                <button class="nav-item active" id="nav-root" title="Mon Drive">${icon('drive', 18)}<span>Mon Drive</span></button>
            </nav>
            <div class="sidebar-spacer"></div>
            <div class="user-card">
                <span class="avatar">${esc(initials(state.user.username || state.user.email))}</span>
                <div class="user-info">
                    <span class="user-name">${esc(state.user.username || '')}</span>
                    <span class="user-email">${esc(state.user.email || '')}</span>
                </div>
                <button class="icon-btn" id="btn-logout" title="Se déconnecter">${icon('logout', 17)}</button>
            </div>
        </aside>
        <div class="main">
            <header class="topbar">
                <div class="breadcrumb" id="breadcrumb"></div>
                <div class="topbar-right">
                    <label class="search">${icon('search', 16)}<input id="search-input" class="search-input" type="text" placeholder="Rechercher dans ce dossier" value="${esc(state.search)}"></label>
                </div>
            </header>
            <div class="toolbar">
                <span class="count" id="item-count"></span>
                <div class="toolbar-right">
                    <select id="sort-select" class="select" title="Trier par">
                        <option value="name-asc">Nom A → Z</option>
                        <option value="name-desc">Nom Z → A</option>
                        <option value="date-desc">Plus récent</option>
                        <option value="size-desc">Taille</option>
                    </select>
                    <div class="view-toggle">
                        <button class="icon-btn ${state.viewMode === 'grid' ? 'active' : ''}" id="view-grid" title="Vue grille">${icon('grid', 16)}</button>
                        <button class="icon-btn ${state.viewMode === 'list' ? 'active' : ''}" id="view-list" title="Vue liste">${icon('list', 16)}</button>
                    </div>
                </div>
            </div>
            <main class="content" id="content"></main>
        </div>
    </div>
    <input type="file" id="file-input" multiple hidden>`;

    app.querySelector('#btn-upload').addEventListener('click', () => app.querySelector('#file-input').click());
    app.querySelector('#file-input').addEventListener('change', (e) => {
        const files = [...e.target.files];
        e.target.value = '';
        if (files.length) uploadFiles(files);
    });
    app.querySelector('#btn-new-folder').addEventListener('click', newFolder);
    app.querySelector('#nav-root').addEventListener('click', goRoot);
    app.querySelector('#btn-logout').addEventListener('click', logout);

    app.querySelector('#search-input').addEventListener('input', (e) => {
        state.search = e.target.value;
        renderContent();
    });
    const sortSel = app.querySelector('#sort-select');
    sortSel.value = state.sort;
    sortSel.addEventListener('change', (e) => { state.sort = e.target.value; renderContent(); });
    app.querySelector('#view-grid').addEventListener('click', () => setViewMode('grid'));
    app.querySelector('#view-list').addEventListener('click', () => setViewMode('list'));

    app.querySelector('#content').addEventListener('click', onContentClick);

    renderBreadcrumb();
    loadFolder();
}

function setViewMode(mode) {
    state.viewMode = mode;
    localStorage.setItem('drivesync:viewMode', mode);
    app.querySelector('#view-grid')?.classList.toggle('active', mode === 'grid');
    app.querySelector('#view-list')?.classList.toggle('active', mode === 'list');
    renderContent();
}

function renderBreadcrumb() {
    const bc = app.querySelector('#breadcrumb');
    if (!bc) return;
    bc.innerHTML = state.path.map((p, i) => {
        const last = i === state.path.length - 1;
        if (last) {
            return `<span class="crumb current">${i === 0 ? icon('drive', 16) : ''}<span>${esc(p.name)}</span></span>`;
        }
        return `<button class="crumb" data-idx="${i}"><span>${esc(p.name)}</span></button>${icon('chevron', 14, 'crumb-sep')}`;
    }).join('');
    bc.querySelectorAll('.crumb[data-idx]').forEach((b) =>
        b.addEventListener('click', () => navigateTo(Number(b.dataset.idx)))
    );
}

function goRoot() {
    state.path = [state.path[0]];
    loadFolder();
}

function navigateTo(index) {
    state.path = state.path.slice(0, index + 1);
    loadFolder();
}

function openFolder(item) {
    state.path.push({ id: item.nodeId, name: item.name });
    loadFolder();
}

/* ================= data loading ================= */

async function loadFolder() {
    state.loading = true;
    state.loadError = null;
    renderBreadcrumb();
    renderContent();
    const parentId = currentParentId();
    try {
        const [folders, files] = await Promise.all([
            api.listFolders(parentId),
            api.listFiles(parentId),
        ]);
        // Folder list returns nodes: id = node id (used as parentId), element_id = folder id (used for CRUD)
        state.folders = (folders || []).map((f) => ({
            kind: 'folder', id: f.element_id, nodeId: f.id, name: f.name, size: null, createdAt: null,
        }));
        state.files = (files || []).map((f) => ({
            kind: 'file', id: f.id, nodeId: null, name: f.name, size: Number(f.size) || 0, createdAt: f.created_at,
        }));
    } catch (err) {
        state.loadError = err.message || 'Erreur';
        handleError(err);
    } finally {
        state.loading = false;
        renderBreadcrumb();
        renderContent();
    }
}

function visibleItems() {
    const q = state.search.trim().toLowerCase();
    let folders = [...state.folders];
    let files = [...state.files];
    if (q) {
        folders = folders.filter((i) => i.name.toLowerCase().includes(q));
        files = files.filter((i) => i.name.toLowerCase().includes(q));
    }
    const nameDir = state.sort === 'name-desc' ? -1 : 1;
    folders.sort((a, b) => a.name.localeCompare(b.name, 'fr') * nameDir);
    const dir = state.sort.endsWith('desc') ? -1 : 1;
    files.sort((a, b) => {
        if (state.sort.startsWith('name')) return a.name.localeCompare(b.name, 'fr') * dir;
        if (state.sort.startsWith('date')) return (new Date(a.createdAt) - new Date(b.createdAt)) * dir;
        return (a.size - b.size) * dir; // size
    });
    return [...folders, ...files];
}

function findItem(id, kind) {
    return (kind === 'folder' ? state.folders : state.files).find((i) => i.id === id);
}

/* ================= content rendering ================= */

function tileHTML(item) {
    const cat = item.kind === 'folder' ? 'folder' : categoryOf(item.name);
    const ic = item.kind === 'folder' ? 'folder' : (cat === 'file' ? 'file' : cat);
    const meta = item.kind === 'folder'
        ? 'Dossier'
        : `${formatBytes(item.size)}${item.createdAt ? ` · ${formatDate(item.createdAt)}` : ''}`;
    return `
    <div class="tile" data-id="${esc(item.id)}" data-kind="${item.kind}" title="${esc(item.name)}">
        <div class="tile-actions">
            ${item.kind === 'file' ? `<button class="icon-btn sm" data-action="download" title="Télécharger">${icon('download', 15)}</button>` : ''}
            <button class="icon-btn sm" data-action="rename" title="Renommer">${icon('pencil', 15)}</button>
            <button class="icon-btn sm danger" data-action="delete" title="Supprimer">${icon('trash', 15)}</button>
        </div>
        <div class="tile-icon"><span class="icon-badge ${cat}">${icon(ic, 30)}</span></div>
        <div class="tile-name">${esc(item.name)}</div>
        <div class="tile-meta">${meta}</div>
    </div>`;
}

function rowHTML(item) {
    const cat = item.kind === 'folder' ? 'folder' : categoryOf(item.name);
    const ic = item.kind === 'folder' ? 'folder' : (cat === 'file' ? 'file' : cat);
    return `
    <div class="list-row" data-id="${esc(item.id)}" data-kind="${item.kind}" title="${esc(item.name)}">
        <div class="list-name"><span class="icon-badge sm ${cat}">${icon(ic, 18)}</span><span>${esc(item.name)}</span></div>
        <span class="list-size">${item.kind === 'folder' ? '—' : formatBytes(item.size)}</span>
        <span class="list-date">${item.createdAt ? formatDate(item.createdAt) : '—'}</span>
        <span class="row-actions">
            ${item.kind === 'file' ? `<button class="icon-btn sm" data-action="download" title="Télécharger">${icon('download', 15)}</button>` : ''}
            <button class="icon-btn sm" data-action="rename" title="Renommer">${icon('pencil', 15)}</button>
            <button class="icon-btn sm danger" data-action="delete" title="Supprimer">${icon('trash', 15)}</button>
        </span>
    </div>`;
}

function renderContent() {
    const c = app.querySelector('#content');
    if (!c) return;
    const count = app.querySelector('#item-count');

    if (state.loading) {
        if (count) count.textContent = '';
        c.innerHTML = `<div class="state"><span class="spinner big"></span></div>`;
        return;
    }
    if (state.loadError) {
        if (count) count.textContent = '';
        c.innerHTML = `<div class="state">
            <span class="empty-icon">${icon('alert', 40)}</span>
            <h3>Impossible de charger le dossier</h3>
            <p>${esc(state.loadError)}</p>
            <button class="btn btn-ghost" id="retry-load" style="margin-top:8px">Réessayer</button>
        </div>`;
        c.querySelector('#retry-load').addEventListener('click', loadFolder);
        return;
    }

    const items = visibleItems();
    if (count) count.textContent = `${items.length} élément${items.length > 1 ? 's' : ''}`;

    if (!items.length) {
        const q = state.search.trim();
        c.innerHTML = `<div class="state">
            <span class="empty-icon">${icon(q ? 'search' : 'folder', 40)}</span>
            <h3>${q ? 'Aucun résultat' : 'Ce dossier est vide'}</h3>
            <p>${q ? `Aucun élément ne correspond à « ${esc(q)} » dans ce dossier.` : 'Envoyez un fichier ou créez un dossier pour commencer.'}</p>
        </div>`;
        return;
    }

    c.innerHTML = state.viewMode === 'grid'
        ? `<div class="grid">${items.map(tileHTML).join('')}</div>`
        : `<div class="list">
             <div class="list-row list-head"><span>Nom</span><span>Taille</span><span>Modifié</span><span></span></div>
             ${items.map(rowHTML).join('')}
           </div>`;
}

function onContentClick(e) {
    const actionBtn = e.target.closest('[data-action]');
    if (actionBtn) {
        e.stopPropagation();
        const row = actionBtn.closest('[data-id]');
        const item = row && findItem(row.dataset.id, row.dataset.kind);
        if (!item) return;
        const action = actionBtn.dataset.action;
        if (action === 'rename') renameItem(item);
        else if (action === 'delete') confirmDelete(item);
        else if (action === 'download') downloadFile(item);
        return;
    }
    const row = e.target.closest('[data-id]');
    if (!row) return;
    const item = findItem(row.dataset.id, row.dataset.kind);
    if (!item) return;
    if (item.kind === 'folder') openFolder(item);
    else openPreview(item);
}

/* ================= actions ================= */

function newFolder() {
    promptModal({
        title: 'Nouveau dossier',
        label: 'Nom du dossier',
        placeholder: 'Mon dossier',
        submitLabel: 'Créer',
        onSubmit: async (name) => {
            await api.createFolder(name, currentParentId());
            toast(`Dossier « ${name} » créé`, 'success');
            await loadFolder();
        },
    });
}

function renameItem(item) {
    promptModal({
        title: item.kind === 'folder' ? 'Renommer le dossier' : 'Renommer le fichier',
        label: 'Nouveau nom',
        value: item.name,
        submitLabel: 'Renommer',
        onSubmit: async (name) => {
            if (item.kind === 'folder') await api.renameFolder(item.id, name);
            else await api.renameFile(item.id, name);
            toast('Nom mis à jour', 'success');
            await loadFolder();
        },
    });
}

function confirmDelete(item) {
    const kind = item.kind === 'folder' ? 'le dossier' : 'le fichier';
    confirmModal({
        title: `Supprimer ${kind} ?`,
        message: `« ${item.name} » sera supprimé définitivement. Cette action est irréversible.`,
        dangerLabel: 'Supprimer',
        onConfirm: async () => {
            if (item.kind === 'folder') await api.deleteFolder(item.id);
            else await api.deleteFile(item.id);
            toast(`« ${item.name} » supprimé`, 'success');
            await loadFolder();
        },
    });
}

async function downloadFile(item) {
    try {
        const f = await api.getFile(item.id);
        const blob = base64ToBlob(f.content, mimeOf(item.name));
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = item.name;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 5000);
        toast(`Téléchargement de « ${item.name} »`, 'success');
    } catch (err) {
        handleError(err, 'Téléchargement impossible');
    }
}

async function openPreview(item) {
    let previewUrl = null;
    const m = openModal({
        title: item.name,
        wide: true,
        bodyHTML: `<div class="preview-loading"><span class="spinner big"></span></div>`,
        onClose: () => { if (previewUrl) URL.revokeObjectURL(previewUrl); },
        buttons: [
            { label: 'Télécharger', kind: 'primary', onClick: () => downloadFile(item) },
            { label: 'Renommer', onClick: (close) => { close(); renameItem(item); } },
            { label: 'Supprimer', kind: 'danger', onClick: (close) => { close(); confirmDelete(item); } },
        ],
    });
    try {
        const f = await api.getFile(item.id);
        if (modalState?.overlay !== m.overlay) return; // modal was closed meanwhile
        const cat = categoryOf(item.name);
        const mime = mimeOf(item.name);
        let contentHTML = '';
        if (cat === 'image') {
            contentHTML = `<div class="preview-media"><img src="data:${mime};base64,${f.content}" alt="${esc(item.name)}"></div>`;
        } else if (cat === 'text' || cat === 'code') {
            contentHTML = `<pre class="preview-text">${esc(base64ToText(f.content))}</pre>`;
        } else if (cat === 'pdf' || cat === 'video' || cat === 'audio') {
            previewUrl = URL.createObjectURL(base64ToBlob(f.content, mime));
            if (cat === 'video') contentHTML = `<div class="preview-media"><video controls src="${previewUrl}"></video></div>`;
            else if (cat === 'audio') contentHTML = `<div class="preview-media audio-wrap"><span class="icon-badge audio big">${icon('audio', 36)}</span><audio controls src="${previewUrl}"></audio></div>`;
            else contentHTML = `<iframe class="preview-frame" src="${previewUrl}" title="${esc(item.name)}"></iframe>`;
        } else {
            contentHTML = `<div class="preview-empty">
                <span class="icon-badge ${cat} big">${icon(cat === 'file' ? 'file' : cat, 38)}</span>
                <p>Aperçu indisponible pour ce type de fichier.<br>Vous pouvez toujours le télécharger.</p>
            </div>`;
        }
        m.overlay.querySelector('.modal-body').innerHTML =
            `<div class="preview-meta">${formatBytes(item.size)}${item.createdAt ? ` · ajouté le ${formatDate(item.createdAt)}` : ''}</div>` + contentHTML;
    } catch (err) {
        handleError(err, 'Aperçu indisponible');
        closeModal();
    }
}

async function uploadFiles(files) {
    const parentId = currentParentId();
    for (const file of files) {
        const t = el(`<div class="toast info">
            <span class="toast-ic">${icon('upload', 17)}</span>
            <div class="upload-body">
                <span class="upload-name">${esc(file.name)}</span>
                <div class="progress"><div class="progress-bar"></div></div>
            </div>
        </div>`);
        toastsEl.appendChild(t);
        const bar = t.querySelector('.progress-bar');
        const nameEl = t.querySelector('.upload-name');
        const icEl = t.querySelector('.toast-ic');
        const finish = (cls, msg, ms) => {
            t.classList.remove('info');
            t.classList.add(cls);
            icEl.innerHTML = cls === 'success' ? icon('check', 17) : icon('alert', 17);
            nameEl.textContent = msg;
            setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 320); }, ms);
        };
        try {
            await api.upload(file, file.name, parentId, (p) => { bar.style.width = `${Math.round(p * 100)}%`; });
            finish('success', `${file.name} envoyé`, 2600);
        } catch (err) {
            if (err.status === 401) handleError(err);
            finish('error', err.status === 401 ? 'Session expirée' : (err.message || `Échec de l'envoi de ${file.name}`), 4200);
        }
    }
    await loadFolder();
}

/* ================= drag & drop ================= */

let dragDepth = 0;
const dropOverlay = el(`<div class="drop-overlay" hidden><div class="drop-inner">${icon('upload', 42)}<p>Déposez vos fichiers pour les envoyer dans ce dossier</p></div></div>`);
document.body.appendChild(dropOverlay);

window.addEventListener('dragenter', (e) => {
    if (state.view !== 'drive') return;
    if (!e.dataTransfer?.types?.includes('Files')) return;
    dragDepth++;
    dropOverlay.hidden = false;
});
window.addEventListener('dragover', (e) => {
    if (state.view === 'drive') e.preventDefault();
});
window.addEventListener('dragleave', () => {
    dragDepth = Math.max(0, dragDepth - 1);
    if (!dragDepth) dropOverlay.hidden = true;
});
window.addEventListener('drop', (e) => {
    e.preventDefault();
    dragDepth = 0;
    dropOverlay.hidden = true;
    if (state.view !== 'drive') return;
    const files = [...(e.dataTransfer?.files || [])];
    if (files.length) uploadFiles(files);
});

/* ================= boot ================= */

function render() {
    if (state.view === 'drive' && state.user) renderDrive();
    else renderAuth();
}

function init() {
    const saved = localStorage.getItem('drivesync:user');
    if (saved) {
        try {
            state.user = JSON.parse(saved);
            state.view = 'drive';
            render(); // renderDrive() triggers loadFolder(); a 401 sends us back to login
            return;
        } catch {
            localStorage.removeItem('drivesync:user');
        }
    }
    render();
}

init();
