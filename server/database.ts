import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import type { Student, StudentInput } from './types';

const DB_FILE = path.join(process.cwd(), 'data', 'students.json');

function ensureDataDirectory() {
  const dataDir = path.join(process.cwd(), 'data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
}

function readDatabase(): Student[] {
  ensureDataDirectory();
  if (!fs.existsSync(DB_FILE)) {
    return [];
  }
  const data = fs.readFileSync(DB_FILE, 'utf-8');
  return JSON.parse(data);
}

function writeDatabase(students: Student[]): void {
  ensureDataDirectory();
  fs.writeFileSync(DB_FILE, JSON.stringify(students, null, 2));
}

export const db = {
  getAllStudents(): Student[] {
    return readDatabase();
  },

  getStudentById(id: string): Student | undefined {
    const students = readDatabase();
    return students.find(s => s.id === id);
  },

  getStudentByEmail(email: string): Student | undefined {
    const students = readDatabase();
    return students.find(s => s.email.toLowerCase() === email.toLowerCase());
  },

  createStudent(input: StudentInput): Student {
    const students = readDatabase();
    const now = new Date().toISOString();
    const newStudent: Student = {
      id: uuidv4(),
      ...input,
      created_at: now,
      updated_at: now,
    };
    students.push(newStudent);
    writeDatabase(students);
    return newStudent;
  },

  updateStudent(id: string, input: Partial<StudentInput>): Student | null {
    const students = readDatabase();
    const index = students.findIndex(s => s.id === id);
    if (index === -1) {
      return null;
    }
    students[index] = {
      ...students[index],
      ...input,
      updated_at: new Date().toISOString(),
    };
    writeDatabase(students);
    return students[index];
  },

  deleteStudent(id: string): boolean {
    const students = readDatabase();
    const index = students.findIndex(s => s.id === id);
    if (index === -1) {
      return false;
    }
    students.splice(index, 1);
    writeDatabase(students);
    return true;
  },

  isHealthy(): boolean {
    try {
      ensureDataDirectory();
      return true;
    } catch {
      return false;
    }
  },

  seedData(students: Student[]): void {
    writeDatabase(students);
  }
};
