import mahasiswaService from '../services/mahasiswaService';
import { Mahasiswa } from '../services/mahasiswaService';

// Sample mahasiswa data for testing
export const sampleMahasiswaData: Omit<Mahasiswa, 'id' | 'createdAt' | 'updatedAt'>[] = [
  {
    nim: '2021001',
    nama: 'Ahmad Rizki',
    email: 'ahmad.rizki@example.com',
    jurusan: 'Teknik Informatika',
    angkatan: 2021,
  },
  {
    nim: '2021002',
    nama: 'Siti Nurhaliza',
    email: 'siti.nurhaliza@example.com',
    jurusan: 'Sistem Informasi',
    angkatan: 2021,
  },
  {
    nim: '2020003',
    nama: 'Budi Santoso',
    email: 'budi.santoso@example.com',
    jurusan: 'Teknik Informatika',
    angkatan: 2020,
  },
  {
    nim: '2022004',
    nama: 'Dewi Lestari',
    email: 'dewi.lestari@example.com',
    jurusan: 'Manajemen',
    angkatan: 2022,
  },
  {
    nim: '2021005',
    nama: 'Eko Prasetyo',
    email: 'eko.prasetyo@example.com',
    jurusan: 'Teknik Elektro',
    angkatan: 2021,
  },
];

// Function to add sample data to Firestore (for testing purposes)
export const addSampleData = async (): Promise<void> => {
  try {
    for (const mahasiswa of sampleMahasiswaData) {
      await mahasiswaService.addMahasiswa(mahasiswa);
    }
    console.log('Sample data added successfully');
  } catch (error) {
    console.error('Failed to add sample data:', error);
  }
};
