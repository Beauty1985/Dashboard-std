import { Student, Lecturer } from '../types';

/**
 * Clean string for CSV formatting
 */
const cleanCSVField = (val: any): string => {
  if (val === null || val === undefined) return '';
  const str = String(val).replace(/"/g, '""'); // escape double quotes
  if (str.includes(',') || str.includes('\n') || str.includes('"')) {
    return `"${str}"`;
  }
  return str;
};

/**
 * Export Students to CSV
 */
export const exportStudentsToCSV = (students: Student[]): void => {
  const headers = ['รหัสสตรีม/ID', 'ปีการศึกษา', 'ภาคการศึกษา', 'ระดับการศึกษา', 'คณะวิชา', 'หลักสูตร/สาขาวิชา', 'สถานภาพ', 'สัญชาติ'];
  const rows = students.map(s => [
    s.id,
    s.academicYear,
    s.semester,
    s.educationLevel,
    s.faculty,
    s.program,
    s.status,
    s.nationality
  ]);

  const csvContent = [
    headers.map(cleanCSVField).join(','),
    ...rows.map(row => row.map(cleanCSVField).join(','))
  ].join('\n');

  // Add UTF-8 BOM (\uFEFF) so Excel opens Thai language correctly
  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `bu_students_${new Date().toISOString().split('T')[0]}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

/**
 * Export Lecturers to CSV
 */
export const exportLecturersToCSV = (lecturers: Lecturer[]): void => {
  const headers = ['รหัสบุคลากร', 'ชื่อ-นามสกุล', 'ตำแหน่งบุคลากร', 'หน่วยงานที่สังกัด', 'อีเมล', 'เบอร์ภายใน', 'คณะวิชาที่รับผิดชอบ (คั่นด้วย |)'];
  const rows = lecturers.map(l => [
    l.employeeId,
    l.name,
    l.position,
    l.department,
    l.email,
    l.internalPhone,
    l.allowedFaculties.join('|')
  ]);

  const csvContent = [
    headers.map(cleanCSVField).join(','),
    ...rows.map(row => row.map(cleanCSVField).join(','))
  ].join('\n');

  // Add UTF-8 BOM
  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `bu_lecturers_${new Date().toISOString().split('T')[0]}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

/**
 * Parse CSV String into Student objects
 */
export const parseStudentsCSV = (csvText: string): Partial<Student>[] => {
  const lines = csvText.split(/\r?\n/);
  if (lines.length < 2) return [];

  // Simple CSV parser that handles quotes and commas
  const parseCSVLine = (text: string): string[] => {
    const result: string[] = [];
    let cur = '';
    let inQuotes = false;
    for (let i = 0; i < text.length; i++) {
      const char = text[i];
      if (char === '"') {
        if (inQuotes && text[i + 1] === '"') {
          cur += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (char === ',' && !inQuotes) {
        result.push(cur.trim());
        cur = '';
      } else {
        cur += char;
      }
    }
    result.push(cur.trim());
    return result;
  };

  const headers = parseCSVLine(lines[0].replace(/^\uFEFF/, '')); // strip BOM if exists
  
  const studentList: Partial<Student>[] = [];

  for (let i = 1; i < lines.length; i++) {
    if (!lines[i].trim()) continue;
    const values = parseCSVLine(lines[i]);
    
    // Create mapping based on standard headers or column order
    // Order fallback: id, year, semester, level, faculty, program, status, nationality
    const id = values[0] || `CSV${Math.floor(1000 + Math.random() * 9000)}`;
    const academicYear = values[1] || '2567';
    const semester = values[2] || '1';
    const educationLevel = values[3] || 'ปริญญาตรี';
    const faculty = values[4] || 'คณะเทคโนโลยีสารสนเทศและนวัตกรรม';
    const program = values[5] || 'วิทยาการคอมพิวเตอร์';
    const status = values[6] || 'ปกติ';
    const nationality = values[7] || 'ไทย';

    studentList.push({
      id,
      academicYear,
      semester,
      educationLevel,
      faculty,
      program,
      status,
      nationality
    });
  }

  return studentList;
};

/**
 * Parse CSV String into Lecturer objects
 */
export const parseLecturersCSV = (csvText: string): Partial<Lecturer>[] => {
  const lines = csvText.split(/\r?\n/);
  if (lines.length < 2) return [];

  const parseCSVLine = (text: string): string[] => {
    const result: string[] = [];
    let cur = '';
    let inQuotes = false;
    for (let i = 0; i < text.length; i++) {
      const char = text[i];
      if (char === '"') {
        if (inQuotes && text[i + 1] === '"') {
          cur += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (char === ',' && !inQuotes) {
        result.push(cur.trim());
        cur = '';
      } else {
        cur += char;
      }
    }
    result.push(cur.trim());
    return result;
  };

  const linesToParse = lines.slice(1);
  const lecturerList: Partial<Lecturer>[] = [];

  for (const line of linesToParse) {
    if (!line.trim()) continue;
    const values = parseCSVLine(line);
    
    // Fallback order: employeeId, name, position, department, email, phone, allowedFaculties
    const employeeId = values[0] || `EMP${Math.floor(10000 + Math.random() * 90000)}`;
    const name = values[1] || 'อาจารย์ใหม่';
    const position = values[2] || 'อาจารย์';
    const department = values[3] || 'คณะเทคโนโลยีสารสนเทศและนวัตกรรม';
    const email = values[4] || 'new.l@bu.ac.th';
    const internalPhone = values[5] || '-';
    // Allow multiple faculties split by '|'
    const facultiesStr = values[6] || department;
    const allowedFaculties = facultiesStr.split('|').map(f => f.trim()).filter(Boolean);

    lecturerList.push({
      id: email.replace(/[@.]/g, '_'), // document ID safe
      employeeId,
      name,
      position,
      department,
      email,
      internalPhone,
      allowedFaculties
    });
  }

  return lecturerList;
};
