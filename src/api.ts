import type { Student, StudentInput, ApiResponse, PaginatedResponse } from './types';

const API_BASE = '/api/students';

export async function fetchStudents(
  page: number = 1,
  limit: number = 10,
  search: string = '',
  sortBy: string = 'last_name',
  sortOrder: 'asc' | 'desc' = 'asc'
): Promise<PaginatedResponse> {
  const params = new URLSearchParams({
    page: page.toString(),
    limit: limit.toString(),
    search,
    sortBy,
    sortOrder,
  });

  const response = await fetch(`${API_BASE}?${params}`);
  if (!response.ok) {
    throw new Error('Failed to fetch students');
  }
  return response.json();
}

export async function fetchStudent(id: string): Promise<ApiResponse<Student>> {
  const response = await fetch(`${API_BASE}/${id}`);
  if (!response.ok) {
    throw new Error('Failed to fetch student');
  }
  return response.json();
}

export async function createStudent(input: StudentInput): Promise<ApiResponse<Student>> {
  const response = await fetch(API_BASE, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(input),
  });

  const data = await response.json();
  if (!response.ok) {
    return data;
  }
  return data;
}

export async function updateStudent(id: string, input: Partial<StudentInput>): Promise<ApiResponse<Student>> {
  const response = await fetch(`${API_BASE}/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(input),
  });

  const data = await response.json();
  if (!response.ok) {
    return data;
  }
  return data;
}

export async function deleteStudent(id: string): Promise<ApiResponse<void>> {
  const response = await fetch(`${API_BASE}/${id}`, {
    method: 'DELETE',
  });

  const data = await response.json();
  if (!response.ok) {
    return data;
  }
  return data;
}

export async function checkHealth(): Promise<{ status: string }> {
  const response = await fetch('/healthz');
  return response.json();
}
