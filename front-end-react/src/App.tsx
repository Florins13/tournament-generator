import { environment } from './config/environment';

function App() {
  return (
    <main style={{ padding: 24 }}>
      <h1 style={{ color: 'var(--green)', textShadow: 'var(--glow-green)' }}>TOURNAMENT.GEN</h1>
      <p>API: {environment.apiUrl}</p>
    </main>
  );
}

export default App;
