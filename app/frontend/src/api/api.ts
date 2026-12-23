type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

interface FetchOptions {
		method?: HttpMethod;
		body?: unknown;
}

export class ApiError extends Error {
		status: number;
		data: unknown;

		constructor(message: string, status: number, data: unknown = null) {
				super(message);
				this.name = 'ApiError';
				this.status = status;
				this.data = data;
		}
}

export interface User {
		id: string;
		username: string;
		email: string;
}

export interface DriveFile {
		id: string;
		name: string;
		parentId?: string | null;
		content: string | null;
		[key: string]: unknown;
}

export interface DriveFolder {
		id: string;
		name: string;
		parentId?: string | null;
		[key: string]: unknown;
}

export type DriveItem = DriveFile | DriveFolder;

interface CreateFolderBody {
		name: string;
		parentId?: string;
}

class Api {
		static readonly API_URL = '/api';

		static login(email: string, password: string): Promise<User> {
				const body = { email, password };
				return this.fetch<User>('/auth/login', { method: 'POST', body });
		}

		static getCurrentUser(): Promise<User> {
				return this.fetch<User>('/auth/me');
		}

		static register(username: string, email: string, password: string): Promise<User> {
				const body = { username, email, password };
				return this.fetch<User>('/auth/register', { method: 'POST', body });
		}

		static logout(): Promise<void> {
				return this.fetch<void>('/auth/logout', { method: 'POST' });
		}

		static async getDrive(parent: string | null = null): Promise<DriveItem[]> {
				const params = new URLSearchParams();
				if (parent) {
						params.set('parentId', parent);
				}

				const queryString = params.toString();
				const query = queryString ? `?${queryString}` : '';

				const [files, folders] = await Promise.all([
						this.fetch<DriveFile[]>(`/files/files${query}`),
						this.fetch<DriveFolder[]>(`/folders${query}`),
				]);

				const folderItems = folders.map((folder) => ({ ...folder, type: 'folder' }));
				const fileItems = files.map((file) => ({ ...file, type: 'file' }));

				return [...folderItems, ...fileItems];
		}

		static async uploadFile(file: File, parent: string | null = null): Promise<DriveFile> {
				const formData = new FormData();
				formData.append('file', file);
				formData.append('name', file.name);
				if (parent) {
						formData.append('parentId', parent);
				}

				return this.fetch<DriveFile>('/files/upload', { method: 'POST', body: formData });
		}

		static async createFolder(name: string, parent: string | null = null): Promise<DriveFolder> {
				const body: CreateFolderBody = { name };
				if (parent) {
						body.parentId = parent;
				}

				return this.fetch<DriveFolder>('/folders', { method: 'POST', body });
		}

		static async getFile(fileId: string): Promise<DriveFile> {
				return this.fetch<DriveFile>(`/files/${fileId}`);
		}


		static async deleteItem(itemId: string, itemType: string): Promise<void> {
			if (itemType === 'file') {
				return this.deleteFile(itemId);
			} else if (itemType === 'folder') {
				return this.deleteFolder(itemId);
			}
		}

		static async deleteFile(fileId: string): Promise<void> {
				return this.fetch<void>(`/files/${fileId}`, { method: 'DELETE' });
		}

		static async deleteFolder(folderId: string): Promise<void> {
				return this.fetch<void>(`/folders/${folderId}`, { method: 'DELETE' });
		}

		static async fetch<T = unknown>(endpoint: string, option: FetchOptions = {}): Promise<T> {
				const headers: Record<string, string> = {};
				const opts: RequestInit = {
						method: option.method ?? 'GET',
						credentials: 'same-origin',
						headers,
				};

				if (option.body !== undefined) {
						if (option.body instanceof FormData) {
								opts.body = option.body;
						} else {
								headers['Content-Type'] = 'application/json';
								opts.body = JSON.stringify(option.body);
						}
				}

				const res = await fetch(this.API_URL + endpoint, opts);
				const text = await res.text();

				let data: unknown = null;
				if (text) {
						try {
								data = JSON.parse(text);
						} catch {
								data = text;
						}
				}

				if (!res.ok) {
						const message =
								data && typeof data === 'object' && 'message' in data && typeof data.message === 'string'
										? data.message
										: `Erreur ${res.status}`;
						throw new ApiError(message, res.status, data);
				}

				return data as T;
		}
}

export default Api;