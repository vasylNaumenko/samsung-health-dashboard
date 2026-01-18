import { Routes, Route } from 'react-router-dom';
import Layout from './components/layout/Layout';
import ErrorBoundary from './components/ErrorBoundary';
import Dashboard from './pages/Dashboard';
import HeartRate from './pages/HeartRate';
import Sleep from './pages/Sleep';
import Exercise from './pages/Exercise';
import Steps from './pages/Steps';

export default function App() {
  return (
    <ErrorBoundary>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/heart-rate" element={<HeartRate />} />
          <Route path="/sleep" element={<Sleep />} />
          <Route path="/exercise" element={<Exercise />} />
          <Route path="/steps" element={<Steps />} />
        </Routes>
      </Layout>
    </ErrorBoundary>
  );
}
