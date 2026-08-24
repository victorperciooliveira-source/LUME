import { Loader2 } from 'lucide-react';
import { useRouter } from '@/lib/router';
import { useProjects } from '@/hooks/useProjects';
import { useAuth } from '@/hooks/useAuth';
import { Header, Footer } from '@/components/Navigation';
import { HomePage } from '@/pages/HomePage';
import { ExplorePage } from '@/pages/ExplorePage';
import { ProjectDetailPage } from '@/pages/ProjectDetailPage';
import { SubmitPage } from '@/pages/SubmitPage';
import { AboutPage } from '@/pages/AboutPage';
import { AuthPage, ProtectedRoute } from '@/pages/AuthPage';
import { DashboardPage } from '@/pages/DashboardPage';

function App() {
  const { route, navigate } = useRouter();
  const { projects, loading: projectsLoading, error: projectsError, toggleVote } = useProjects();
  const { user, loading: authLoading, signUp, signIn, signOut } = useAuth();

  const isAuthRoute = route.name === 'login' || route.name === 'signup';
  const isProtectedRoute = route.name === 'submit' || route.name === 'dashboard';

  return (
    <div className="app-shell">
      <Header navigate={navigate} user={user} onSignOut={signOut} />
      <main>
        {isAuthRoute ? (
          <AuthPage
            mode={route.name === 'signup' ? 'signup' : 'login'}
            navigate={navigate}
            onSignIn={signIn}
            onSignUp={signUp}
          />
        ) : isProtectedRoute ? (
          <ProtectedRoute user={user} loading={authLoading} navigate={navigate}>
            {route.name === 'submit' && <SubmitPage navigate={navigate} user={user!} />}
            {route.name === 'dashboard' && <DashboardPage user={user!} navigate={navigate} />}
          </ProtectedRoute>
        ) : projectsLoading ? (
          <div className="page-loading">
            <Loader2 size={28} className="spin" />
            <p>Carregando projetos...</p>
          </div>
        ) : projectsError ? (
          <div className="page-loading">
            <h3>Algo deu errado</h3>
            <p>{projectsError}</p>
          </div>
        ) : (
          <>
            {route.name === 'home' && <HomePage projects={projects} onVote={toggleVote} navigate={navigate} />}
            {route.name === 'explore' && <ExplorePage projects={projects} onVote={toggleVote} navigate={navigate} />}
            {route.name === 'project' && (
              <ProjectDetailPage
                project={projects.find((p) => p.id === route.id) ?? null}
                allProjects={projects}
                onVote={toggleVote}
                navigate={navigate}
              />
            )}
            {route.name === 'about' && <AboutPage navigate={navigate} />}
          </>
        )}
      </main>
      <Footer navigate={navigate} />
    </div>
  );
}

export default App;
