import { Student, Lecturer, AdminUser } from './types';

export const INITIAL_STUDENTS: Student[] = [
  // ปีการศึกษา 2567 ภาค 1
  { id: "S1001", academicYear: "2567", semester: "1", educationLevel: "ปริญญาตรี", faculty: "คณะเทคโนโลยีสารสนเทศและนวัตกรรม", program: "วิทยาการคอมพิวเตอร์", status: "ปกติ", nationality: "ไทย" },
  { id: "S1002", academicYear: "2567", semester: "1", educationLevel: "ปริญญาตรี", faculty: "คณะเทคโนโลยีสารสนเทศและนวัตกรรม", program: "วิทยาการคอมพิวเตอร์", status: "ปกติ", nationality: "ไทย" },
  { id: "S1003", academicYear: "2567", semester: "1", educationLevel: "ปริญญาตรี", faculty: "คณะเทคโนโลยีสารสนเทศและนวัตกรรม", program: "เทคโนโลยีสารสนเทศ", status: "ปกติ", nationality: "จีน" },
  { id: "S1004", academicYear: "2567", semester: "1", educationLevel: "ปริญญาตรี", faculty: "คณะบริหารธุรกิจ", program: "การตลาด", status: "ปกติ", nationality: "ไทย" },
  { id: "S1005", academicYear: "2567", semester: "1", educationLevel: "ปริญญาตรี", faculty: "คณะบริหารธุรกิจ", program: "การตลาด", status: "ปกติ", nationality: "ไทย" },
  { id: "S1006", academicYear: "2567", semester: "1", educationLevel: "ปริญญาตรี", faculty: "คณะบริหารธุรกิจ", program: "การเงิน", status: "ลาพัก", nationality: "ไทย" },
  { id: "S1007", academicYear: "2567", semester: "1", educationLevel: "ปริญญาตรี", faculty: "คณะนิเทศศาสตร์", program: "การสร้างสรรค์คอนเทนต์และสื่อดิจิทัล", status: "ปกติ", nationality: "ไทย" },
  { id: "S1008", academicYear: "2567", semester: "1", educationLevel: "ปริญญาโท", faculty: "คณะเทคโนโลยีสารสนเทศและนวัตกรรม", program: "เทคโนโลยีสารสนเทศ", status: "ปกติ", nationality: "จีน" },
  { id: "S1009", academicYear: "2567", semester: "1", educationLevel: "ปริญญาเอก", faculty: "คณะเทคโนโลยีสารสนเทศและนวัตกรรม", program: "วิทยาการคอมพิวเตอร์", status: "ปกติ", nationality: "ไทย" },
  { id: "S1010", academicYear: "2567", semester: "1", educationLevel: "ปริญญาตรี", faculty: "คณะวิศวกรรมศาสตร์", program: "วิศวกรรมคอมพิวเตอร์", status: "ปกติ", nationality: "ไทย" },

  // ปีการศึกษา 2567 ภาค 2
  { id: "S1011", academicYear: "2567", semester: "2", educationLevel: "ปริญญาตรี", faculty: "คณะเทคโนโลยีสารสนเทศและนวัตกรรม", program: "วิทยาการคอมพิวเตอร์", status: "ปกติ", nationality: "ไทย" },
  { id: "S1012", academicYear: "2567", semester: "2", educationLevel: "ปริญญาตรี", faculty: "คณะเทคโนโลยีสารสนเทศและนวัตกรรม", program: "วิทยาการคอมพิวเตอร์", status: "ปกติ", nationality: "ไทย" },
  { id: "S1013", academicYear: "2567", semester: "2", educationLevel: "ปริญญาตรี", faculty: "คณะเทคโนโลยีสารสนเทศและนวัตกรรม", program: "เทคโนโลยีสารสนเทศ", status: "ลาพัก", nationality: "ไทย" },
  { id: "S1014", academicYear: "2567", semester: "2", educationLevel: "ปริญญาตรี", faculty: "คณะบริหารธุรกิจ", program: "การตลาด", status: "ปกติ", nationality: "จีน" },
  { id: "S1015", academicYear: "2567", semester: "2", educationLevel: "ปริญญาตรี", faculty: "คณะบริหารธุรกิจ", program: "การเงิน", status: "ปกติ", nationality: "ไทย" },
  { id: "S1016", academicYear: "2567", semester: "2", educationLevel: "ปริญญาตรี", faculty: "คณะนิเทศศาสตร์", program: "การสร้างสรรค์คอนเทนต์และสื่อดิจิทัล", status: "ปกติ", nationality: "ไทย" },
  { id: "S1017", academicYear: "2567", semester: "2", educationLevel: "ปริญญาตรี", faculty: "คณะนิเทศศาสตร์", program: "การสร้างสรรค์คอนเทนต์และสื่อดิจิทัล", status: "พ้นสภาพ", nationality: "ไทย" },
  { id: "S1018", academicYear: "2567", semester: "2", educationLevel: "ปริญญาตรี", faculty: "คณะบัญชี", program: "การบัญชี", status: "ปกติ", nationality: "ไทย" },

  // ปีการศึกษา 2566 ภาค 1
  { id: "S1101", academicYear: "2566", semester: "1", educationLevel: "ปริญญาตรี", faculty: "คณะเทคโนโลยีสารสนเทศและนวัตกรรม", program: "วิทยาการคอมพิวเตอร์", status: "ปกติ", nationality: "ไทย" },
  { id: "S1102", academicYear: "2566", semester: "1", educationLevel: "ปริญญาตรี", faculty: "คณะเทคโนโลยีสารสนเทศและนวัตกรรม", program: "วิทยาการคอมพิวเตอร์", status: "ปกติ", nationality: "จีน" },
  { id: "S1103", academicYear: "2566", semester: "1", educationLevel: "ปริญญาตรี", faculty: "คณะเทคโนโลยีสารสนเทศและนวัตกรรม", program: "เทคโนโลยีสารสนเทศ", status: "ปกติ", nationality: "ไทย" },
  { id: "S1104", academicYear: "2566", semester: "1", educationLevel: "ปริญญาตรี", faculty: "คณะบริหารธุรกิจ", program: "การตลาด", status: "ปกติ", nationality: "ไทย" },
  { id: "S1105", academicYear: "2566", semester: "1", educationLevel: "ปริญญาตรี", faculty: "คณะบริหารธุรกิจ", program: "การเงิน", status: "ปกติ", nationality: "ไทย" },
  { id: "S1106", academicYear: "2566", semester: "1", educationLevel: "ปริญญาตรี", faculty: "คณะนิเทศศาสตร์", program: "การสร้างสรรค์คอนเทนต์และสื่อดิจิทัล", status: "ปกติ", nationality: "ไทย" },
  { id: "S1107", academicYear: "2566", semester: "1", educationLevel: "ปริญญาตรี", faculty: "คณะบัญชี", program: "การบัญชี", status: "ปกติ", nationality: "ไทย" },
  { id: "S1108", academicYear: "2566", semester: "1", educationLevel: "ปริญญาตรี", faculty: "คณะบัญชี", program: "การบัญชี", status: "ปกติ", nationality: "ไทย" },
  { id: "S1109", academicYear: "2566", semester: "1", educationLevel: "ปริญญาโท", faculty: "คณะบริหารธุรกิจ", program: "การตลาด", status: "ปกติ", nationality: "จีน" },
  { id: "S1110", academicYear: "2566", semester: "1", educationLevel: "ปริญญาเอก", faculty: "คณะเทคโนโลยีสารสนเทศและนวัตกรรม", program: "วิทยาการคอมพิวเตอร์", status: "ปกติ", nationality: "อื่น ๆ" },

  // ปีการศึกษา 2566 ภาค 2
  { id: "S1201", academicYear: "2566", semester: "2", educationLevel: "ปริญญาตรี", faculty: "คณะเทคโนโลยีสารสนเทศและนวัตกรรม", program: "วิทยาการคอมพิวเตอร์", status: "ปกติ", nationality: "ไทย" },
  { id: "S1202", academicYear: "2566", semester: "2", educationLevel: "ปริญญาตรี", faculty: "คณะเทคโนโลยีสารสนเทศและนวัตกรรม", program: "เทคโนโลยีสารสนเทศ", status: "ปกติ", nationality: "จีน" },
  { id: "S1203", academicYear: "2566", semester: "2", educationLevel: "ปริญญาตรี", faculty: "คณะบริหารธุรกิจ", program: "การตลาด", status: "สำเร็จการศึกษา", nationality: "ไทย" },
  { id: "S1204", academicYear: "2566", semester: "2", educationLevel: "ปริญญาตรี", faculty: "คณะบริหารธุรกิจ", program: "การตลาด", status: "ปกติ", nationality: "ไทย" },
  { id: "S1205", academicYear: "2566", semester: "2", educationLevel: "ปริญญาตรี", faculty: "คณะบริหารธุรกิจ", program: "การเงิน", status: "ปกติ", nationality: "ไทย" },
  { id: "S1206", academicYear: "2566", semester: "2", educationLevel: "ปริญญาตรี", faculty: "คณะนิเทศศาสตร์", program: "การสร้างสรรค์คอนเทนต์และสื่อดิจิทัล", status: "ปกติ", nationality: "ไทย" },
  { id: "S1207", academicYear: "2566", semester: "2", educationLevel: "ปริญญาตรี", faculty: "คณะบัญชี", program: "การบัญชี", status: "ปกติ", nationality: "ไทย" },
  { id: "S1208", academicYear: "2566", semester: "2", educationLevel: "ปริญญาตรี", faculty: "คณะบัญชี", program: "การบัญชี", status: "พ้นสภาพ", nationality: "ไทย" },

  // ปีการศึกษา 2566 ภาค ฤดูร้อน
  { id: "S1301", academicYear: "2566", semester: "ฤดูร้อน", educationLevel: "ปริญญาตรี", faculty: "คณะเทคโนโลยีสารสนเทศและนวัตกรรม", program: "วิทยาการคอมพิวเตอร์", status: "ปกติ", nationality: "ไทย" },
  { id: "S1302", academicYear: "2566", semester: "ฤดูร้อน", educationLevel: "ปริญญาตรี", faculty: "คณะบริหารธุรกิจ", program: "การตลาด", status: "ปกติ", nationality: "ไทย" },
  { id: "S1303", academicYear: "2566", semester: "ฤดูร้อน", educationLevel: "ปริญญาตรี", faculty: "คณะบัญชี", program: "การบัญชี", status: "ปกติ", nationality: "ไทย" },

  // ปีการศึกษา 2565 ภาค 1
  { id: "S1401", academicYear: "2565", semester: "1", educationLevel: "ปริญญาตรี", faculty: "คณะเทคโนโลยีสารสนเทศและนวัตกรรม", program: "วิทยาการคอมพิวเตอร์", status: "สำเร็จการศึกษา", nationality: "ไทย" },
  { id: "S1402", academicYear: "2565", semester: "1", educationLevel: "ปริญญาตรี", faculty: "คณะเทคโนโลยีสารสนเทศและนวัตกรรม", program: "เทคโนโลยีสารสนเทศ", status: "สำเร็จการศึกษา", nationality: "ไทย" },
  { id: "S1403", academicYear: "2565", semester: "1", educationLevel: "ปริญญาตรี", faculty: "คณะบริหารธุรกิจ", program: "การตลาด", status: "ปกติ", nationality: "ไทย" },
  { id: "S1404", academicYear: "2565", semester: "1", educationLevel: "ปริญญาตรี", faculty: "คณะบริหารธุรกิจ", program: "การเงิน", status: "สำเร็จการศึกษา", nationality: "ไทย" },
  { id: "S1405", academicYear: "2565", semester: "1", educationLevel: "ปริญญาตรี", faculty: "คณะนิเทศศาสตร์", program: "การสร้างสรรค์คอนเทนต์และสื่อดิจิทัล", status: "สำเร็จการศึกษา", nationality: "ไทย" },
  { id: "S1406", academicYear: "2565", semester: "1", educationLevel: "ปริญญาตรี", faculty: "คณะบัญชี", program: "การบัญชี", status: "สำเร็จการศึกษา", nationality: "ไทย" },

  // ปีการศึกษา 2565 ภาค 2
  { id: "S1501", academicYear: "2565", semester: "2", educationLevel: "ปริญญาตรี", faculty: "คณะเทคโนโลยีสารสนเทศและนวัตกรรม", program: "วิทยาการคอมพิวเตอร์", status: "สำเร็จการศึกษา", nationality: "ไทย" },
  { id: "S1502", academicYear: "2565", semester: "2", educationLevel: "ปริญญาตรี", faculty: "คณะบริหารธุรกิจ", program: "การตลาด", status: "ปกติ", nationality: "ไทย" },
  { id: "S1503", academicYear: "2565", semester: "2", educationLevel: "ปริญญาตรี", faculty: "คณะบัญชี", program: "การบัญชี", status: "สำเร็จการศึกษา", nationality: "ไทย" }
];

export const INITIAL_LECTURERS: Lecturer[] = [
  {
    id: "L001",
    employeeId: "105021",
    name: "ดร.สมชาย ใจดี",
    position: "อาจารย์ประจำสาขาวิชา",
    department: "คณะเทคโนโลยีสารสนเทศและนวัตกรรม",
    email: "somchai.j@bu.ac.th",
    internalPhone: "1234",
    allowedFaculties: ["คณะเทคโนโลยีสารสนเทศและนวัตกรรม", "คณะวิศวกรรมศาสตร์"]
  },
  {
    id: "L002",
    employeeId: "105022",
    name: "ผศ.ดร.วรรณพร รักษาการ",
    position: "รองคณบดีฝ่ายวิชาการ",
    department: "คณะบริหารธุรกิจ",
    email: "wannaporn.r@bu.ac.th",
    internalPhone: "5678",
    allowedFaculties: ["คณะบริหารธุรกิจ", "คณะบัญชี"]
  },
  {
    id: "L003",
    employeeId: "105023",
    name: "ดร.นิรุตต์ สื่อมวลชน",
    position: "คณบดี",
    department: "คณะนิเทศศาสตร์",
    email: "nirut.s@bu.ac.th",
    internalPhone: "9012",
    allowedFaculties: ["คณะนิเทศศาสตร์"]
  },
  {
    // Lecturer profile matching user email for testing
    id: "walailuk_p_bu_ac_th_lecturer",
    employeeId: "102030",
    name: "ดร.วลัยลักษณ์ ปลื้มจิต",
    position: "อาจารย์ประจำคณะ",
    department: "คณะเทคโนโลยีสารสนเทศและนวัตกรรม",
    email: "walailuk.p@bu.ac.th",
    internalPhone: "7744",
    allowedFaculties: ["คณะเทคโนโลยีสารสนเทศและนวัตกรรม"]
  }
];

export const INITIAL_ADMINS: AdminUser[] = [
  {
    id: "A001",
    employeeId: "201010",
    name: "นายสมพงษ์ แอดมินดีเลิศ",
    position: "เจ้าหน้าที่เทคโนโลยีสารสนเทศ",
    department: "สำนักคอมพิวเตอร์",
    email: "sompong.a@bu.ac.th",
    internalPhone: "9999"
  },
  {
    id: "walailuk_p_bu_ac_th", // We will match this doc ID or check email
    employeeId: "999999",
    name: "ดร.วลัยลักษณ์ ปลื้มจิต (แอดมินระบบ)",
    position: "ผู้บริหารระบบวิเคราะห์ข้อมูล",
    department: "ฝ่ายประกันคุณภาพและการตัดสินใจ",
    email: "walailuk.p@bu.ac.th",
    internalPhone: "8888"
  }
];

export const AVAILABLE_FACULTIES = [
  "คณะเทคโนโลยีสารสนเทศและนวัตกรรม",
  "คณะบริหารธุรกิจ",
  "คณะนิเทศศาสตร์",
  "คณะวิศวกรรมศาสตร์",
  "คณะบัญชี"
];

export const AVAILABLE_PROGRAMS_BY_FACULTY: { [key: string]: string[] } = {
  "คณะเทคโนโลยีสารสนเทศและนวัตกรรม": ["วิทยาการคอมพิวเตอร์", "เทคโนโลยีสารสนเทศ", "เกมและสื่อเชิงโต้ตอบ"],
  "คณะบริหารธุรกิจ": ["การตลาด", "การเงิน", "การจัดการ", "ธุรกิจระหว่างประเทศ"],
  "คณะนิเทศศาสตร์": ["การสร้างสรรค์คอนเทนต์และสื่อดิจิทัล", "ภาพยนตร์", "การประชาสัมพันธ์"],
  "คณะวิศวกรรมศาสตร์": ["วิศวกรรมคอมพิวเตอร์", "วิศวกรรมไฟฟ้า", "วิศวกรรมมัลติมีเดีย"],
  "คณะบัญชี": ["การบัญชี"]
};

export const AVAILABLE_LEVELS = [
  "ปริญญาตรี",
  "ปริญญาโท",
  "ปริญญาเอก"
];

export const AVAILABLE_STATUSES = [
  "ปกติ",
  "ลาพัก",
  "พ้นสภาพ",
  "สำเร็จการศึกษา"
];

export const AVAILABLE_NATIONALITIES = [
  "ไทย",
  "จีน",
  "พม่า",
  "กัมพูชา",
  "อเมริกัน",
  "อื่น ๆ"
];

export const AVAILABLE_SEMESTERS = [
  "1",
  "2",
  "ฤดูร้อน"
];

export const AVAILABLE_YEARS = [
  "2565",
  "2566",
  "2567",
  "2568"
];
