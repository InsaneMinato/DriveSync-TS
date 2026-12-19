import { Link } from 'react-router-dom'

export default function Home() {
  return (
    <div>
      <h1>DriveSync</h1>
      <Link to="/user">Go login or register</Link>
    </div>
    
  );
}