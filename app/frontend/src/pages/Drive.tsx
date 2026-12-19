import { useEffect, useState } from 'react';
import api from '../api/api'

export default function Drive() {
    const [data, setData] = useState<any[]>([]);

    useEffect(() => {
        void loadDrive().then(setData);
    }, []);

    return (
        <div>
            <ul>
                {data.map((item) => (
                    <li key={item.id}>{item.name}</li>
                )   )}
            </ul>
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