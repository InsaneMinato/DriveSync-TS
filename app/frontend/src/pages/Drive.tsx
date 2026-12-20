import { useEffect, useState } from 'react';
import api from '../api/api'
import { Navigate } from 'react-router-dom';
import { useSession } from '../hooks/useSession';
import { useRef } from 'react';

export default function Drive() {
	const fileInputRef = useRef<HTMLInputElement>(null);
	const [data, setData] = useState<any[]>([]);

	useEffect(() => {
		void loadDrive().then(setData);
	}, []);

	const { checkingSession, isAuthenticated } = useSession();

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
						<li key={item.id}>{item.name}</li>
					))}
				</ul>
			</div>
			<div>
				 <input
					type="file"
					ref={fileInputRef}
					style={{ display: 'none' }}
					onChange={(e) => handleFileChange(e, setData)}
					/>
					<button type="button" onClick={() => fileInputRef.current?.click()}>
					Upload File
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

async function loadDrive() {
	try {
		const data = await api.getDrive();
		console.log('Drive data:', data);
		return data;
	} catch (err) {
		console.error('Failed to load drive data:', err);
		return [];
	}
}

async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>, setData: React.Dispatch<React.SetStateAction<any[]>>) {
  const file = e.target.files?.[0];
  if (!file) return;

  try {
    await api.uploadFile(file);
    const data = await loadDrive();
    setData(data);
  } catch (err) {
    console.error('Upload failed:', err);
  } finally {
    e.target.value = '';
  }
}
