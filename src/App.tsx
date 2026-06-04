import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { isLoggedIn } from "./lib/auth";
import Layout from "./components/Layout";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Vehicles from "./pages/Vehicles";
import VehicleForm from "./pages/VehicleForm";
import Drivers from "./pages/Drivers";
import Mates from "./pages/Mates";
import Queues from "./pages/Queues";
import Zones from "./pages/Zones";
import Live from "./pages/Live";

function Guard({ children }: { children: React.ReactNode }) {
  return isLoggedIn() ? <>{children}</> : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<Guard><Layout /></Guard>}>
          <Route index element={<Dashboard />} />
          <Route path="vehicles" element={<Vehicles />} />
          <Route path="vehicles/new" element={<VehicleForm />} />
          <Route path="drivers" element={<Drivers />} />
          <Route path="mates" element={<Mates />} />
          <Route path="queues" element={<Queues />} />
          <Route path="zones" element={<Zones />} />
          <Route path="live" element={<Live />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
