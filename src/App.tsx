import React from 'react';
import {MotionConfig, motion} from 'motion/react';
import {AppShell} from './components/AppShell';
import {ConfirmDialog} from './components/ConfirmDialog';
import {OfflineIndicator} from './components/PWAComponents';
import {TaskFormModal} from './components/TaskFormModal';
import {ToastContainer} from './components/ToastContainer';
import {StudyFlowProvider, useStudyFlow} from './context/StudyFlowContext';
import {AnalyticsPage} from './pages/AnalyticsPage';
import {CalendarPage} from './pages/CalendarPage';
import {DashboardPage} from './pages/DashboardPage';
import {NotesPage} from './pages/NotesPage';
import {PomodoroPage} from './pages/PomodoroPage';
import {SchedulePage} from './pages/SchedulePage';
import {SettingsPage} from './pages/SettingsPage';
import {StudyGoalsPage} from './pages/StudyGoalsPage';
import {SubjectsPage} from './pages/SubjectsPage';
import {TasksPage} from './pages/TasksPage';

const PageRouter: React.FC = () => {
  const {
    activePage,
    quickTaskModalOpen,
    quickTaskDefaultDate,
    closeQuickTaskModal,
  } = useStudyFlow();

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return <DashboardPage />;
      case 'tasks':
        return <TasksPage />;
      case 'calendar':
        return <CalendarPage />;
      case 'schedule':
        return <SchedulePage />;
      case 'subjects':
        return <SubjectsPage />;
      case 'notes':
        return <NotesPage />;
      case 'goals':
        return <StudyGoalsPage />;
      case 'analytics':
        return <AnalyticsPage />;
      case 'pomodoro':
        return <PomodoroPage />;
      case 'settings':
        return <SettingsPage />;
      default:
        return <DashboardPage />;
    }
  };

  return (
    <AppShell>
      <motion.div
        key={activePage}
        initial={{opacity: 0, y: 4}}
        animate={{opacity: 1, y: 0}}
        transition={{duration: 0.16, ease: [0.16, 1, 0.3, 1]}}
      >
        {renderPage()}
      </motion.div>

      <TaskFormModal
        open={quickTaskModalOpen}
        onClose={closeQuickTaskModal}
        defaultDate={quickTaskDefaultDate}
      />
      <ConfirmDialog />
      <ToastContainer />
      <OfflineIndicator />
    </AppShell>
  );
};

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <StudyFlowProvider>
        <PageRouter />
      </StudyFlowProvider>
    </MotionConfig>
  );
}
