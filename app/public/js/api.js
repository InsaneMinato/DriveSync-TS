/* DriveSync API client — talks to the Express backend under /api.
   Auth is cookie-based (httpOnly JWT), so every request uses credentials: 'same-origin'. */

const BASE = '/api';

async function request(path, { method = 'GET', body } = {}) {
    const opts = { method, credentials: 'same-origin', headers: {} };
    if (body !== undefined) {
        opts.headers['Content-Type'] = 'application/json';
        opts.body = JSON.stringify(body);
    }
    const res = await fetch(BASE + path, opts);
    const text = await res.text();
    let data = null;
    if (text) {
        try { data = JSON.parse(text); } catch { data = text; }
    }
    if (!res.ok) {
        const err = new Error((data && data.message) || `Erreur ${res.status}`);
        err.status = res.status;
        throw err;
    }
    return data;
}

/* Upload uses XHR so we can report upload progress. */
function upload(file, name, parentId, onProgress) {
    return new Promise((resolve, reject) => {
        const fd = new FormData();
        fd.append('file', file, file.name);
        fd.append('name', name);
        if (parentId) fd.append('parentId', parentId);

        const xhr = new XMLHttpRequest();
        xhr.open('POST', BASE + '/files/upload');
        xhr.withCredentials = true;
        xhr.upload.addEventListener('progress', (e) => {
            if (e.lengthComputable && onProgress) onProgress(e.loaded / e.total);
        });
        xhr.addEventListener('load', () => {
            let data = null;
            try { data = JSON.parse(xhr.responseText); } catch { /* non-JSON body */ }
            if (xhr.status >= 200 && xhr.status < 300) resolve(data);
            else {
                const err = new Error((data && data.message) || `Erreur ${xhr.status}`);
                err.status = xhr.status;
                reject(err);
            }
        });
        xhr.addEventListener('error', () => reject(new Error("Erreur réseau lors de l'envoi")));
        xhr.send(fd);
    });
}

export const api = {
    register: (username, email, password) =>
        request('/auth/register', { method: 'POST', body: { username, email, password } }),
    login: (email, password) =>
        request('/auth/login', { method: 'POST', body: { email, password } }),
    logout: () => request('/auth/logout', { method: 'POST' }),

    // parentId is the *node* id of the parent folder (null/undefined = root)
    listFolders: (parentId) =>
        request('/folders' + (parentId ? `?parentId=${encodeURIComponent(parentId)}` : '')),
    createFolder: (name, parentId) =>
        request('/folders', { method: 'POST', body: parentId ? { name, parentId } : { name } }),
    // folder CRUD uses the folder (element) id
    renameFolder: (id, name) =>
        request(`/folders/${encodeURIComponent(id)}`, { method: 'PATCH', body: { name } }),
    deleteFolder: (id) =>
        request(`/folders/${encodeURIComponent(id)}`, { method: 'DELETE' }),

    listFiles: (parentId) =>
        request('/files/files' + (parentId ? `?parentId=${encodeURIComponent(parentId)}` : '')),
    getFile: (id) => request(`/files/${encodeURIComponent(id)}`),
    renameFile: (id, name) =>
        request(`/files/${encodeURIComponent(id)}`, { method: 'PATCH', body: { name } }),
    deleteFile: (id) => request(`/files/${encodeURIComponent(id)}`, { method: 'DELETE' }),
    upload,
};

/* ---------- formatting / file helpers ---------- */

export function formatBytes(n) {
    n = Number(n) || 0;
    if (n < 1024) return `${n} o`;
    const units = ['Ko', 'Mo', 'Go', 'To'];
    let v = n;
    let i = -1;
    do { v /= 1024; i++; } while (v >= 1024 && i < units.length - 1);
    const rounded = v >= 100 ? Math.round(v) : Math.round(v * 10) / 10;
    return `${rounded} ${units[i]}`;
}

export function formatDate(iso) {
    if (!iso) return '';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function extOf(name) {
    const s = String(name || '');
    const i = s.lastIndexOf('.');
    return i > 0 ? s.slice(i + 1).toLowerCase() : '';
}

const MIME = {
    png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif',
    webp: 'image/webp', svg: 'image/svg+xml', bmp: 'image/bmp', ico: 'image/x-icon', avif: 'image/avif',
    mp3: 'audio/mpeg', wav: 'audio/wav', ogg: 'audio/ogg', m4a: 'audio/mp4', flac: 'audio/flac',
    mp4: 'video/mp4', webm: 'video/webm', mov: 'video/quicktime', mkv: 'video/x-matroska', avi: 'video/x-msvideo',
    pdf: 'application/pdf',
    zip: 'application/zip', gz: 'application/gzip', tar: 'application/x-tar',
    '7z': 'application/x-7z-compressed', rar: 'application/vnd.rar', bz2: 'application/x-bzip2', xz: 'application/x-xz',
    txt: 'text/plain', md: 'text/markdown', csv: 'text/csv', log: 'text/plain',
    json: 'application/json', html: 'text/html', css: 'text/css', js: 'text/javascript',
    xml: 'application/xml', yml: 'text/yaml', yaml: 'text/yaml', sql: 'application/sql',
};

export function mimeOf(name) {
    return MIME[extOf(name)] || 'application/octet-stream';
}

export function categoryOf(name) {
    const e = extOf(name);
    if (['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg', 'bmp', 'ico', 'avif'].includes(e)) return 'image';
    if (['mp3', 'wav', 'ogg', 'm4a', 'flac'].includes(e)) return 'audio';
    if (['mp4', 'webm', 'mov', 'mkv', 'avi'].includes(e)) return 'video';
    if (e === 'pdf') return 'pdf';
    if (['zip', 'gz', 'tar', '7z', 'rar', 'bz2', 'xz'].includes(e)) return 'archive';
    if (['txt', 'md', 'csv', 'log'].includes(e)) return 'text';
    if (['js', 'ts', 'jsx', 'tsx', 'html', 'css', 'json', 'xml', 'yml', 'yaml', 'py', 'java',
        'c', 'cpp', 'h', 'go', 'rs', 'sh', 'sql', 'php', 'rb', 'swift', 'kt', 'env'].includes(e)) return 'code';
    return 'file';
}

export function base64ToBlob(b64, mime) {
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new Blob([bytes], { type: mime || 'application/octet-stream' });
}

export function base64ToText(b64) {
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder('utf-8').decode(bytes);
}
