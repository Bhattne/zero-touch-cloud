import Dashboard from './components/Dashboard';

function App() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-violet-50 py-10 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-extrabold bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
            Zero-Touch Cloud Assistant
          </h1>
          <p className="text-gray-500 mt-2">Manage your cloud server using plain English or voice commands</p>
        </div>
        <Dashboard />
      </div>
    </div>
  );
}

export default App;