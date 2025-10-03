import { useState, useEffect, FormEvent } from 'react';
import { ArrowLeft, Save } from 'lucide-react';
import { fetchStudent, createStudent, updateStudent } from '../api';
import type { Student, StudentInput, ValidationError } from '../types';

interface StudentFormProps {
  studentId?: string;
  onBack: () => void;
  onSuccess: () => void;
}

export default function StudentForm({ studentId, onBack, onSuccess }: StudentFormProps) {
  const [formData, setFormData] = useState<StudentInput>({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    date_of_birth: '',
    course: '',
    year: undefined,
    address: '',
    notes: '',
  });
  const [loading, setLoading] = useState(false);
  const [loadingStudent, setLoadingStudent] = useState(!!studentId);
  const [error, setError] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<ValidationError[]>([]);

  useEffect(() => {
    if (studentId) {
      const loadStudent = async () => {
        try {
          setLoadingStudent(true);
          const response = await fetchStudent(studentId);
          if (response.success && response.data) {
            const student = response.data;
            setFormData({
              first_name: student.first_name,
              last_name: student.last_name,
              email: student.email,
              phone: student.phone || '',
              date_of_birth: student.date_of_birth || '',
              course: student.course || '',
              year: student.year,
              address: student.address || '',
              notes: student.notes || '',
            });
          } else {
            setError(response.error || 'Failed to load student');
          }
        } catch (err) {
          setError('Failed to load student');
        } finally {
          setLoadingStudent(false);
        }
      };

      loadStudent();
    }
  }, [studentId]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'year' ? (value ? parseInt(value) : undefined) : value,
    }));
    setValidationErrors(prev => prev.filter(err => err.field !== name));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setValidationErrors([]);

    try {
      const response = studentId
        ? await updateStudent(studentId, formData)
        : await createStudent(formData);

      if (response.success) {
        onSuccess();
      } else {
        setError(response.error || 'Failed to save student');
        if (response.errors) {
          setValidationErrors(response.errors);
        }
      }
    } catch (err) {
      setError('Failed to save student. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getFieldError = (field: string) => {
    return validationErrors.find(err => err.field === field)?.message;
  };

  if (loadingStudent) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Loading student...</div>
      </div>
    );
  }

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
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="px-8 py-6 border-b border-gray-200">
          <h1 className="text-2xl font-bold text-gray-900">
            {studentId ? 'Edit Student' : 'Add New Student'}
          </h1>
        </div>

        <form onSubmit={handleSubmit} className="px-8 py-6 space-y-6">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="first_name" className="block text-sm font-medium text-gray-700 mb-1">
                First Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="first_name"
                name="first_name"
                value={formData.first_name}
                onChange={handleChange}
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  getFieldError('first_name') ? 'border-red-500' : 'border-gray-300'
                }`}
                required
              />
              {getFieldError('first_name') && (
                <p className="mt-1 text-sm text-red-600">{getFieldError('first_name')}</p>
              )}
            </div>

            <div>
              <label htmlFor="last_name" className="block text-sm font-medium text-gray-700 mb-1">
                Last Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="last_name"
                name="last_name"
                value={formData.last_name}
                onChange={handleChange}
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  getFieldError('last_name') ? 'border-red-500' : 'border-gray-300'
                }`}
                required
              />
              {getFieldError('last_name') && (
                <p className="mt-1 text-sm text-red-600">{getFieldError('last_name')}</p>
              )}
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                Email <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  getFieldError('email') ? 'border-red-500' : 'border-gray-300'
                }`}
                required
              />
              {getFieldError('email') && (
                <p className="mt-1 text-sm text-red-600">{getFieldError('email')}</p>
              )}
            </div>

            <div>
              <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
                Phone
              </label>
              <input
                type="tel"
                id="phone"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  getFieldError('phone') ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              {getFieldError('phone') && (
                <p className="mt-1 text-sm text-red-600">{getFieldError('phone')}</p>
              )}
            </div>

            <div>
              <label htmlFor="date_of_birth" className="block text-sm font-medium text-gray-700 mb-1">
                Date of Birth
              </label>
              <input
                type="date"
                id="date_of_birth"
                name="date_of_birth"
                value={formData.date_of_birth}
                onChange={handleChange}
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  getFieldError('date_of_birth') ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              {getFieldError('date_of_birth') && (
                <p className="mt-1 text-sm text-red-600">{getFieldError('date_of_birth')}</p>
              )}
            </div>

            <div>
              <label htmlFor="course" className="block text-sm font-medium text-gray-700 mb-1">
                Course
              </label>
              <input
                type="text"
                id="course"
                name="course"
                value={formData.course}
                onChange={handleChange}
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  getFieldError('course') ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              {getFieldError('course') && (
                <p className="mt-1 text-sm text-red-600">{getFieldError('course')}</p>
              )}
            </div>

            <div>
              <label htmlFor="year" className="block text-sm font-medium text-gray-700 mb-1">
                Year
              </label>
              <select
                id="year"
                name="year"
                value={formData.year || ''}
                onChange={handleChange}
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  getFieldError('year') ? 'border-red-500' : 'border-gray-300'
                }`}
              >
                <option value="">Select year</option>
                <option value="1">Year 1</option>
                <option value="2">Year 2</option>
                <option value="3">Year 3</option>
                <option value="4">Year 4</option>
              </select>
              {getFieldError('year') && (
                <p className="mt-1 text-sm text-red-600">{getFieldError('year')}</p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="address" className="block text-sm font-medium text-gray-700 mb-1">
              Address
            </label>
            <input
              type="text"
              id="address"
              name="address"
              value={formData.address}
              onChange={handleChange}
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                getFieldError('address') ? 'border-red-500' : 'border-gray-300'
              }`}
            />
            {getFieldError('address') && (
              <p className="mt-1 text-sm text-red-600">{getFieldError('address')}</p>
            )}
          </div>

          <div>
            <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-1">
              Notes
            </label>
            <textarea
              id="notes"
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              rows={4}
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                getFieldError('notes') ? 'border-red-500' : 'border-gray-300'
              }`}
            />
            {getFieldError('notes') && (
              <p className="mt-1 text-sm text-red-600">{getFieldError('notes')}</p>
            )}
          </div>

          <div className="flex items-center justify-end gap-4 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onBack}
              className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <Save size={20} />
              {loading ? 'Saving...' : studentId ? 'Update Student' : 'Create Student'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
