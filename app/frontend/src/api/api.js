class Api {
    static API_URL = "/api"

    static login(email, password) {
        const body = { email, password }
        return this.fetch('/auth/login', { method: 'POST', body })
    }

    static register(username, email, password) {
        const body = { username, email, password }
        return this.fetch('/auth/register', { method: 'POST', body })
    }

    static logout() {
        return this.fetch('/auth/logout', { method: 'POST' })
    }

    static async fetch(endpoint, option = {}){
        const opts = { method: option.method || 'GET', credentials: 'same-origin', headers: {} };
        if (option.body !== undefined) {
            opts.headers['Content-Type'] = 'application/json';
            opts.body = JSON.stringify(option.body);
        }
        const url = this.API_URL + endpoint
        const res = await fetch(url , opts);
        const text = await res.text()
        let data = null
        if (text) {
            try { data = JSON.parse(text); } catch { data = text; }
        }
        if (!res.ok) {
            const err = new Error((data && data.message) || `Erreur ${res.status}`);
            err.status = res.status;
            throw err;
        }
        return data
    }
}

export default Api