import { useState, useEffect } from 'react';
import { ArrowLeft, CreditCard as Edit } from 'lucide-react';
import { fetchStudent } from '../api';
import type { Student } from '../types';

interface StudentViewProps {
  studentId: string;
  onBack: () => void;
  onEdit: (id: string) => void;
}

export default function StudentView({ studentId, onBack, onEdit }: StudentViewProps) {
  const [student, setStudent] = useState<Student | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadStudent = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await fetchStudent(studentId);
        if (response.success && response.data) {
          setStudent(response.data);
        } else {
          setError(response.error || 'Failed to load student');
        }
      } catch (err) {
        setError('Failed to load student. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    loadStudent();
  }, [studentId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Loading student...</div>
      </div>
    );
  }

  if (error || !student) {
    return (
      <div className="space-y-4">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
        >
          <ArrowLeft size={20} />
          Back to Students
        </button>
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          {error || 'Student not found'}
        </div>
      </div>
    );
  }

  const formatDate = (dateString?: string) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
        >
          <ArrowLeft size={20} />
          Back to Students
        </button>
        <button
          onClick={() => onEdit(student.id)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Edit size={20} />
          Edit Student
        </button>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 px-8 py-12">
          <h1 className="text-3xl font-bold text-white">
            {student.first_name} {student.last_name}
          </h1>
          <p className="mt-2 text-blue-100">{student.email}</p>
        </div>

        <div className="px-8 py-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-500 mb-1">First Name</label>
              <p className="text-gray-900">{student.first_name}</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-500 mb-1">Last Name</label>
              <p className="text-gray-900">{student.last_name}</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-500 mb-1">Email</label>
              <p className="text-gray-900">{student.email}</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-500 mb-1">Phone</label>
              <p className="text-gray-900">{student.phone || '-'}</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-500 mb-1">Date of Birth</label>
              <p className="text-gray-900">{formatDate(student.date_of_birth)}</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-500 mb-1">Course</label>
              <p className="text-gray-900">{student.course || '-'}</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-500 mb-1">Year</label>
              <p className="text-gray-900">{student.year ? `Year ${student.year}` : '-'}</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-500 mb-1">Created</label>
              <p className="text-gray-900">{formatDate(student.created_at)}</p>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-500 mb-1">Address</label>
            <p className="text-gray-900">{student.address || '-'}</p>
          </div>

          {student.notes && (
            <div>
              <label className="block text-sm font-medium text-gray-500 mb-1">Notes</label>
              <p className="text-gray-900 whitespace-pre-wrap">{student.notes}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
