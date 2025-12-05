import { firestore } from '../config/firebase';
import authService from './authService';

export interface Mahasiswa {
  id: string;
  nim: string;
  nama: string;
  email: string;
  jurusan: string;
  angkatan: number;
  createdAt: Date;
  updatedAt: Date;
}

class MahasiswaService {
  private get mahasiswaCollection() {
    return firestore().collection('mahasiswa');
  }

  public async initializeDatabase(): Promise<void> {
    try {
      const snapshot = await this.mahasiswaCollection.get();
      if (snapshot.empty) {
        console.log('Database is empty, adding sample data...');
        const { addSampleData } = await import('../data/sampleData');
        await addSampleData();
      }
    } catch (error) {
      console.error('Failed to initialize database:', error);
    }
  }

  public async ensureMahasiswaRecordForCurrentUser(): Promise<void> {
    try {
      const user = authService.getCurrentUser();
      if (!user || !user.email) {
        return;
      }

      const existing = await this.mahasiswaCollection
        .where('createdBy', '==', user.uid)
        .limit(1)
        .get();

      if (!existing.empty) {
        return;
      }

      const defaultNama = user.displayName || user.email.split('@')[0];

      await this.mahasiswaCollection.add({
        nim: 'N/A',
        nama: defaultNama,
        email: user.email,
        jurusan: '',
        angkatan: 0,
        createdAt: firestore.FieldValue.serverTimestamp(),
        updatedAt: firestore.FieldValue.serverTimestamp(),
        createdBy: user.uid,
      });
    } catch {}
  }

  // Get all mahasiswa data
  public async getAllMahasiswa(): Promise<Mahasiswa[]> {
    try {
      const snapshot = await this.mahasiswaCollection.get();
      const mahasiswaList: Mahasiswa[] = [];
      
      snapshot.forEach((doc) => {
        const data = doc.data();
        mahasiswaList.push({
          id: doc.id,
          nim: data.nim || '',
          nama: data.nama || '',
          email: data.email || '',
          jurusan: data.jurusan || '',
          angkatan: data.angkatan || 0,
          createdAt: data.createdAt?.toDate() || new Date(),
          updatedAt: data.updatedAt?.toDate() || new Date(),
        });
      });
      
      return mahasiswaList;
    } catch (error) {
      throw new Error(`Failed to fetch mahasiswa data: ${error}`);
    }
  }

  // Get mahasiswa by ID
  public async getMahasiswaById(id: string): Promise<Mahasiswa | null> {
    try {
      const doc = await this.mahasiswaCollection.doc(id).get();
      
      if (!doc.exists) {
        return null;
      }
      
      const data = doc.data();
      if (!data) return null;
      
      return {
        id: doc.id,
        nim: data.nim || '',
        nama: data.nama || '',
        email: data.email || '',
        jurusan: data.jurusan || '',
        angkatan: data.angkatan || 0,
        createdAt: data.createdAt?.toDate() || new Date(),
        updatedAt: data.updatedAt?.toDate() || new Date(),
      };
    } catch (error) {
      throw new Error(`Failed to fetch mahasiswa by ID: ${error}`);
    }
  }

  // Add new mahasiswa
  public async addMahasiswa(mahasiswa: Omit<Mahasiswa, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
    try {
      const user = authService.getCurrentUser();
      if (!user) {
        throw new Error('User must be authenticated to add mahasiswa data');
      }

      const existing = await this.mahasiswaCollection
        .where('createdBy', '==', user.uid)
        .limit(1)
        .get();

      if (!existing.empty) {
        const docId = existing.docs[0].id;
        await this.mahasiswaCollection.doc(docId).update({
          ...mahasiswa,
          updatedAt: firestore.FieldValue.serverTimestamp(),
          updatedBy: user.uid,
        });
        return docId;
      }

      const docRef = await this.mahasiswaCollection.add({
        ...mahasiswa,
        createdAt: firestore.FieldValue.serverTimestamp(),
        updatedAt: firestore.FieldValue.serverTimestamp(),
        createdBy: user.uid,
      });
      return docRef.id;
    } catch (error) {
      throw new Error(`Failed to add mahasiswa: ${error}`);
    }
  }

  // Update mahasiswa
  public async updateMahasiswa(id: string, updates: Partial<Omit<Mahasiswa, 'id' | 'createdAt'>>): Promise<void> {
    try {
      const user = authService.getCurrentUser();
      if (!user) {
        throw new Error('User must be authenticated to update mahasiswa data');
      }

      await this.mahasiswaCollection.doc(id).update({
        ...updates,
        updatedAt: firestore.FieldValue.serverTimestamp(),
        updatedBy: user.uid,
      });
    } catch (error) {
      throw new Error(`Failed to update mahasiswa: ${error}`);
    }
  }

  // Delete mahasiswa
  public async deleteMahasiswa(id: string): Promise<void> {
    try {
      const user = authService.getCurrentUser();
      if (!user) {
        throw new Error('User must be authenticated to delete mahasiswa data');
      }

      await this.mahasiswaCollection.doc(id).delete();
    } catch (error) {
      throw new Error(`Failed to delete mahasiswa: ${error}`);
    }
  }

  // Real-time listener for mahasiswa data changes
  public onMahasiswaChanged(callback: (mahasiswaList: Mahasiswa[]) => void): () => void {
    return this.mahasiswaCollection.onSnapshot((snapshot) => {
      const mahasiswaList: Mahasiswa[] = [];
      
      snapshot.forEach((doc) => {
        const data = doc.data();
        mahasiswaList.push({
          id: doc.id,
          nim: data.nim || '',
          nama: data.nama || '',
          email: data.email || '',
          jurusan: data.jurusan || '',
          angkatan: data.angkatan || 0,
          createdAt: data.createdAt?.toDate() || new Date(),
          updatedAt: data.updatedAt?.toDate() || new Date(),
        });
      });
      
      callback(mahasiswaList);
    });
  }
}

export default new MahasiswaService();
