import { useSearchParams, useParams } from 'react-router-dom';
import { useSession } from '../hooks/useSession';
import api, { DriveFile } from '../api/api';
import { Navigate } from 'react-router-dom';
import { useEffect, useState } from 'react';

export default function File() {
    const { checkingSession, isAuthenticated } = useSession();
    const { id } = useParams<{ id: string }>();
    const [error, setError] = useState(false);
    const [file, setFile] = useState<DriveFile | null>(null);

    useEffect(() => {
    if (isAuthenticated && id) {
        api.getFile(id)
            .then((data) => setFile(data))
            .catch((err) => {
                console.error(err);
                setError(true);
            });
        }
    }, [isAuthenticated, id]);

    if (checkingSession) return <p>Chargement de la session...</p>;
    if (!isAuthenticated) return <Navigate to="/user" replace />;    
    if (!file) return <p>Chargement du fichier...</p>;
    if (error) return <h1>Erreur lors du chargement du fichier</h1>;


    return (
        <div>
            <h1>{file.name}</h1>
            {typeof file.content === 'string' && (
                <pre>{decodeBase64(file.content)}</pre>
            )}
        </div>
    );
}

function decodeBase64(base64: string): string {
    const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
    return new TextDecoder('utf-8').decode(bytes);
}
