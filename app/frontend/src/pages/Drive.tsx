import { useEffect, useState } from 'react';
import api from '../api/api'
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { useSession } from '../hooks/useSession';
import { useRef } from 'react';

export default function Drive() {
	const fileInputRef = useRef<HTMLInputElement>(null);
	const [data, setData] = useState<any[]>([]);
	const [searchParams, setSearchParams] = useSearchParams();
	const { checkingSession, isAuthenticated } = useSession();
	const navigate = useNavigate();

	const parentId = searchParams.get('folder');
	const openFolder = (id: string) => setSearchParams({ folder: id });

	useEffect(() => {
		if (!isAuthenticated) return;
    	void loadDrive(parentId).then(setData);
	}, [parentId, isAuthenticated]);

	const handleItemClick = (item: any) => {
        if (item.type === 'folder') {
            openFolder(item.id);
        } else if (item.type === 'file') {
            navigate(`/file/${item.id}`);
        }
    };

	if (checkingSession) {
		return <div>Loading...</div>;
	}

	if (!isAuthenticated) {
		return <Navigate to="/user" replace />;
	}

	return (
		<div>
			<div>
				<ul>
					{data.map((item) => (
						<div key={item.id}>
							<li onClick={() => handleItemClick(item)}>
								{item.type === 'folder' ? '📁 ' : '📄 '}
								{item.name}
							</li>
							<button onClick={async () => {
								if (!window.confirm(`Are you sure you want to delete ${item.name}?`)) {
									return;
								}								
								try {
									await api.deleteItem(item.id, item.type);
									const updatedData = await loadDrive(parentId);
									setData(updatedData);
								} catch (err) {
									console.error('Delete failed:', err);
								}
							}}>Delete</button>
						</div>
					))}
					
				</ul>
			</div>
			<div>
				<input
					type="file"
					ref={fileInputRef}
					style={{ display: 'none' }}
					onChange={(e) => { handleFileChange(e, setData, parentId) }}
				/>
				<button type="button" onClick={() => fileInputRef.current?.click()}>
					Upload File
				</button>
			</div>
			<div>
				<button type="button" onClick={() => handleCreateFolder(setData, parentId)}>
					New Folder
				</button>
			</div>
			<div>
				<button type="button" onClick={async () => {
					await api.logout();
					window.location.href = '/user';
				}}>Logout</button>
			</div>
		</div>
	);
}

async function loadDrive(parentId?: string | null) {
    try {
        return await api.getDrive(parentId ?? null);
    } catch (err) {
        console.error('Failed to load drive data:', err);
        return [];
    }
}

async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>, setData: React.Dispatch<React.SetStateAction<any[]>>, parentId?: string | null) {
  const file = e.target.files?.[0];
  if (!file) return;

  try {
	await api.uploadFile(file, parentId ?? null);
	const data = await loadDrive(parentId);
    setData(data);
  } catch (err) {
    console.error('Upload failed:', err);
  } finally {
    e.target.value = '';
  }
}


async function handleCreateFolder(setData: React.Dispatch<React.SetStateAction<any[]>>, parentId?: string | null) {
  const folderName = prompt('Enter folder name:');
  if (!folderName) return;

  try {
	await api.createFolder(folderName, parentId ?? null);
	const data = await loadDrive(parentId);
	setData(data);
  } catch (err) {
	console.error('Create folder failed:', err);
  }
}
