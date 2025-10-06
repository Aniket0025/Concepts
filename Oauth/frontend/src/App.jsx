import './App.css'

function App() {
  const loginWithGoogle = () => {
    // Redirect to backend OAuth route; Vite proxy will forward /api to http://localhost:4000
    window.location.href = '/api/auth/google'
  }

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: '#0f172a',
      color: 'white'
    }}>
      <div style={{ textAlign: 'center' }}>
        <h1 style={{ marginBottom: 16 }}>OAuth Demo</h1>
        <p style={{ opacity: 0.8, marginBottom: 24 }}>
          Sign in to continue
        </p>
        <button
          onClick={loginWithGoogle}
          style={{
            padding: '10px 16px',
            borderRadius: 8,
            border: '1px solid #334155',
            background: '#1e293b',
            color: 'white',
            cursor: 'pointer'
          }}
        >
          Login with Google
        </button>
      </div>
    </div>
  )
}

export default App
