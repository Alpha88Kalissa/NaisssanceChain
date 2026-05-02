import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Landing from "./pages/Landing.tsx";
import Login from "./pages/Login.tsx";
import AgentLayout from "./pages/agent/AgentLayout.tsx";
import AgentDashboard from "./pages/agent/Dashboard.tsx";
import AgentNew from "./pages/agent/NewRecord.tsx";
import AgentSuccess from "./pages/agent/Success.tsx";
import AgentList from "./pages/agent/List.tsx";
import AgentSync from "./pages/agent/Sync.tsx";
import AgentProfile from "./pages/agent/Profile.tsx";
import AdminLayout from "./pages/admin/AdminLayout.tsx";
import AdminDashboard from "./pages/admin/Dashboard.tsx";
import AdminVerify from "./pages/admin/Verify.tsx";
import AdminRecords from "./pages/admin/Records.tsx";
import AdminRecordDetail from "./pages/admin/RecordDetail.tsx";
import AdminStats from "./pages/admin/Stats.tsx";
import AdminAgents from "./pages/admin/Agents.tsx";
import AgentRecordDetail from "./pages/agent/RecordDetail.tsx";
import NotFound from "./pages/NotFound.tsx";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/agent" element={<AgentLayout />}>
            <Route index element={<AgentDashboard />} />
            <Route path="new" element={<AgentNew />} />
            <Route path="success/:id" element={<AgentSuccess />} />
            <Route path="list" element={<AgentList />} />
            <Route path="record/:id" element={<AgentRecordDetail />} />
            <Route path="sync" element={<AgentSync />} />
            <Route path="profile" element={<AgentProfile />} />
          </Route>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="verify" element={<AdminVerify />} />
            <Route path="records" element={<AdminRecords />} />
            <Route path="records/:id" element={<AdminRecordDetail />} />
            <Route path="stats" element={<AdminStats />} />
            <Route path="agents" element={<AdminAgents />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
