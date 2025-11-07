import React from 'react';
import { ThemeProvider } from './components/ThemeProvider';
import { UserPreferencesProvider } from './context/UserPreferencesContext';
import CommentForm from './pages/CommentForm';
import AdminDashboard from './admin/AdminDashboard';
import VoteWithRevote from './pages/VoteWithRevote';
import HeliosIntegration from './pages/HeliosIntegration';
import ThemeToggle from './components/ThemeToggle';

export default function App(){
  return (
    <ThemeProvider>
      <UserPreferencesProvider>
        <div className="min-h-screen bg-background text-foreground">
          <header className="p-4 border-b flex items-center justify-between">
            <h1 className="text-xl font-bold">Public Comments & Voting (prototype)</h1>
            <div className="flex items-center gap-4">
              <ThemeToggle />
            </div>
          </header>
          <main className="p-4">
            <CommentForm />
            <VoteWithRevote />
            <HeliosIntegration />
            <hr className="my-6" />
            <AdminDashboard />
          </main>
        </div>
      </UserPreferencesProvider>
    </ThemeProvider>
  );
}