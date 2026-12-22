import { useSearchParams, useParams } from 'react-router-dom';
import { useSession } from '../hooks/useSession';
import api, { DriveFile } from '../api/api';
import { Navigate } from 'react-router-dom';
import { useEffect, useState } from 'react';

export default function File() {
    const { checkingSession, isAuthenticated } = useSession();
    const { id } = useParams<{ id: string }>();

    const [file, setFile] = useState<DriveFile | null>(null);

    useEffect(() => {
    if (isAuthenticated && id) {
        api.getFile(id)
            .then((data) => setFile(data))
            .catch((err) => console.error(err));
        }
    }, [isAuthenticated, id]);

    if (checkingSession) return <p>Chargement de la session...</p>;
    if (!isAuthenticated) return <Navigate to="/user" replace />;    
    if (!file) return <p>Chargement du fichier...</p>;

    return (
        <div>
            <h1>{file.name}</h1>
            {typeof file.content === 'string' && <p>{file.content}</p>}
        </div>
    );
}