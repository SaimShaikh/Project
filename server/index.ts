import express from 'express';
import cors from 'cors';
import { db } from './database';
import { validateStudent } from './validation';
import { generateSeedData } from './seed';
import type { StudentInput } from './types';

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

db.seedData(generateSeedData());

app.get('/healthz', (req, res) => {
  const isHealthy = db.isHealthy();
  if (isHealthy) {
    res.json({ status: 'ok' });
  } else {
    res.status(503).json({ status: 'error', message: 'Database unavailable' });
  }
});

app.get('/api/students', (req, res) => {
  try {
    const { page = '1', limit = '10', search = '', sortBy = 'last_name', sortOrder = 'asc' } = req.query;

    let students = db.getAllStudents();

    if (search && typeof search === 'string') {
      const searchLower = search.toLowerCase();
      students = students.filter(s =>
        s.first_name.toLowerCase().includes(searchLower) ||
        s.last_name.toLowerCase().includes(searchLower) ||
        s.email.toLowerCase().includes(searchLower) ||
        (s.course && s.course.toLowerCase().includes(searchLower))
      );
    }

    const validSortFields = ['first_name', 'last_name', 'email', 'course', 'year', 'created_at'];
    const sortField = validSortFields.includes(sortBy as string) ? sortBy as string : 'last_name';
    const order = sortOrder === 'desc' ? -1 : 1;

    students.sort((a, b) => {
      const aVal = a[sortField as keyof typeof a];
      const bVal = b[sortField as keyof typeof b];

      if (aVal === undefined || aVal === null) return 1;
      if (bVal === undefined || bVal === null) return -1;

      if (typeof aVal === 'string' && typeof bVal === 'string') {
        return aVal.localeCompare(bVal) * order;
      }
      if (typeof aVal === 'number' && typeof bVal === 'number') {
        return (aVal - bVal) * order;
      }
      return 0;
    });

    const pageNum = Math.max(1, parseInt(page as string) || 1);
    const limitNum = Math.max(1, Math.min(100, parseInt(limit as string) || 10));
    const total = students.length;
    const totalPages = Math.ceil(total / limitNum);
    const startIndex = (pageNum - 1) * limitNum;
    const endIndex = startIndex + limitNum;

    const paginatedStudents = students.slice(startIndex, endIndex);

    res.json({
      success: true,
      data: paginatedStudents,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch students',
    });
  }
});

app.get('/api/students/:id', (req, res) => {
  try {
    const { id } = req.params;
    const student = db.getStudentById(id);

    if (!student) {
      return res.status(404).json({
        success: false,
        error: 'Student not found',
      });
    }

    res.json({
      success: true,
      data: student,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch student',
    });
  }
});

app.post('/api/students', (req, res) => {
  try {
    const input: StudentInput = req.body;

    const errors = validateStudent(input);
    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        errors,
      });
    }

    const existingStudent = db.getStudentByEmail(input.email);
    if (existingStudent) {
      return res.status(400).json({
        success: false,
        error: 'A student with this email already exists',
        errors: [{ field: 'email', message: 'Email already in use' }],
      });
    }

    const student = db.createStudent(input);

    res.status(201).json({
      success: true,
      data: student,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to create student',
    });
  }
});

app.put('/api/students/:id', (req, res) => {
  try {
    const { id } = req.params;
    const input: Partial<StudentInput> = req.body;

    const existingStudent = db.getStudentById(id);
    if (!existingStudent) {
      return res.status(404).json({
        success: false,
        error: 'Student not found',
      });
    }

    const errors = validateStudent(input, true);
    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        errors,
      });
    }

    if (input.email && input.email !== existingStudent.email) {
      const emailInUse = db.getStudentByEmail(input.email);
      if (emailInUse) {
        return res.status(400).json({
          success: false,
          error: 'Email already in use by another student',
          errors: [{ field: 'email', message: 'Email already in use' }],
        });
      }
    }

    const updatedStudent = db.updateStudent(id, input);

    res.json({
      success: true,
      data: updatedStudent,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to update student',
    });
  }
});

app.delete('/api/students/:id', (req, res) => {
  try {
    const { id } = req.params;

    const student = db.getStudentById(id);
    if (!student) {
      return res.status(404).json({
        success: false,
        error: 'Student not found',
      });
    }

    const success = db.deleteStudent(id);

    if (success) {
      res.json({
        success: true,
        message: 'Student deleted successfully',
      });
    } else {
      res.status(500).json({
        success: false,
        error: 'Failed to delete student',
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to delete student',
    });
  }
});

app.listen(PORT, () => {
  console.log(`API server running on http://localhost:${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/healthz`);
  console.log(`Students API: http://localhost:${PORT}/api/students`);
});
