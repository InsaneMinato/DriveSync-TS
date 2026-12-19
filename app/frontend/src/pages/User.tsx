import api from '../api/api'

export default function User() {
  return (
    <div>
      <h1>Login</h1>
      <form>
        <div>
          <label htmlFor="email">Email</label>
          <input type="email" id="email" />
        </div>
        <div>
          <label htmlFor="password">Password</label>
          <input type="password" id="password" />
        </div>
        <button type="submit">Login</button>
      </form>
    </div>

  );
}

async function handleLogin(email: string, password: string) {
  try {
    return await api.login(email, password);
  } catch (err) {
    console.error('Login failed:', err);
    throw err;
  }
}

/*<form
        onSubmit={async (event) => {
          event.preventDefault();
          const formData = new FormData(event.currentTarget);
          const email = formData.get('email');
          const password = formData.get('password');

          if (typeof email !== 'string' || typeof password !== 'string') {
            throw new Error('Email and password are required.');
          }

          await handleLogin(email, password);
        }}*/