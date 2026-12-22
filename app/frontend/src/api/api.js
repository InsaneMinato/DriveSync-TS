class Api {
    static API_URL = "/api"

    static login(email, password) {
        const body = { email, password };
        return this.fetch('/auth/login', { method: 'POST', body });
    }

    static getCurrentUser() {
        return this.fetch('/auth/me');
    }

    static register(username, email, password) {
        const body = { username, email, password };
        return this.fetch('/auth/register', { method: 'POST', body });
    }

    static logout() {
        return this.fetch('/auth/logout', { method: 'POST' });
    }

    /**
     * @param {string | null} [parent]
     */
    static async getDrive(parent = null) {
        const params = new URLSearchParams();
        if (parent)
            params.set('parentId', parent);

        const query = params.size ? '?' + params : '';

        const [files, folders] = await Promise.all([
            this.fetch(`/files/files${query}`),
            this.fetch(`/folders${query}`),
        ]);

        return [...files, ...folders];
    }

    /**
     * @param {File} file
     * @param {string | null} [parent]
     */
    static async uploadFile(file, parent = null) {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('name', file.name); 
        if (parent) {
            formData.append('parentId', parent);
        }

        return this.fetch('/files/upload', { method: 'POST', body: formData });
    }

    /**
     * @param {string | null} [parent]
     */
    static async createFolder(name, parent = null) {
        const body = { name };
        if (parent) {
            body.parentId = parent;
        }

        return this.fetch('/folders', { method: 'POST', body });
    }
    
    static async fetch(endpoint, option = {}){
        const opts = { method: option.method || 'GET', credentials: 'same-origin', headers: {} };
        if (option.body !== undefined) {
             if (option.body instanceof FormData) {
                opts.body = option.body;
            } else {
                opts.headers['Content-Type'] = 'application/json';
                opts.body = JSON.stringify(option.body);
            }
        }
        const res = await fetch(this.API_URL + endpoint , opts);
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
}

export default Api