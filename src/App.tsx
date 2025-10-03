import { useState } from 'react';
import { GraduationCap } from 'lucide-react';
import StudentList from './components/StudentList';
import StudentView from './components/StudentView';
import StudentForm from './components/StudentForm';

type View = 'list' | 'view' | 'create' | 'edit';

function App() {
  const [currentView, setCurrentView] = useState<View>('list');
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);

  const handleViewStudent = (id: string) => {
    setSelectedStudentId(id);
    setCurrentView('view');
  };

  const handleEditStudent = (id: string) => {
    setSelectedStudentId(id);
    setCurrentView('edit');
  };

  const handleCreateStudent = () => {
    setSelectedStudentId(null);
    setCurrentView('create');
  };

  const handleBackToList = () => {
    setSelectedStudentId(null);
    setCurrentView('list');
  };

  const handleFormSuccess = () => {
    setSelectedStudentId(null);
    setCurrentView('list');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-2 rounded-lg">
              <GraduationCap className="text-white" size={28} />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Student Records</h1>
              <p className="text-sm text-gray-500">Management System</p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {currentView === 'list' && (
          <StudentList
            onViewStudent={handleViewStudent}
            onEditStudent={handleEditStudent}
            onCreateStudent={handleCreateStudent}
          />
        )}

        {currentView === 'view' && selectedStudentId && (
          <StudentView
            studentId={selectedStudentId}
            onBack={handleBackToList}
            onEdit={handleEditStudent}
          />
        )}

        {(currentView === 'create' || currentView === 'edit') && (
          <StudentForm
            studentId={currentView === 'edit' ? selectedStudentId || undefined : undefined}
            onBack={handleBackToList}
            onSuccess={handleFormSuccess}
          />
        )}
      </main>
    </div>
  );
}

export default App;
