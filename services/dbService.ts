
/**
 * IPMS Stable Database Service
 * 브라우저 세션 간 데이터 영속성을 보장하며, 유실 방지 로직이 강화되었습니다.
 */

// 버전을 고정하여 코드 수정 시에도 데이터가 유지되도록 합니다.
const STABLE_KEY = 'SAVE_IPMS_PROD_STABLE_V1';

export const DB_KEYS = {
  ALL_DATA: STABLE_KEY,
  LAST_SYNC: STABLE_KEY + '_sync_time'
};

export interface AppSnapshot {
  tasks: any[];
  leasingUnits: any[];
  facilities: any[];
  risks: any[];
  version: string;
}

export class DBService {
  /**
   * 전체 앱 상태를 하나의 스냅샷으로 안전하게 저장합니다.
   */
  static saveSnapshot(data: AppSnapshot): void {
    try {
      localStorage.setItem(DB_KEYS.ALL_DATA, JSON.stringify(data));
      localStorage.setItem(DB_KEYS.LAST_SYNC, new Date().toISOString());
      console.log('💾 DB Snapshot Saved Successfully');
    } catch (error) {
      console.error('❌ DB Save Failed:', error);
    }
  }

  /**
   * 저장된 스냅샷을 불러옵니다.
   */
  static loadSnapshot(): AppSnapshot | null {
    try {
      const saved = localStorage.getItem(DB_KEYS.ALL_DATA);
      if (!saved) return null;
      return JSON.parse(saved) as AppSnapshot;
    } catch (error) {
      console.error('❌ DB Load Failed:', error);
      return null;
    }
  }

  static getLastSyncTime(): string {
    const time = localStorage.getItem(DB_KEYS.LAST_SYNC);
    return time ? new Date(time).toLocaleTimeString() : 'N/A';
  }

  static clearDatabase(): void {
    localStorage.removeItem(DB_KEYS.ALL_DATA);
    localStorage.removeItem(DB_KEYS.LAST_SYNC);
  }

  /**
   * 파일로 백업하기 (JSON)
   */
  static exportToFile(data: AppSnapshot): void {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `SAVE_IPMS_BACKUP_${new Date().toISOString().slice(0,10)}.json`;
    link.click();
  }

  /**
   * 파일에서 데이터를 읽어와 로컬 저장소에 복원합니다.
   */
  // Fix: Add missing static importBackup method to handle file restoration.
  static importBackup(file: File): Promise<boolean> {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const content = e.target?.result as string;
          const data = JSON.parse(content);
          if (data && typeof data === 'object') {
            this.saveSnapshot(data as AppSnapshot);
            resolve(true);
          } else {
            resolve(false);
          }
        } catch (error) {
          console.error('❌ Import failed:', error);
          resolve(false);
        }
      };
      reader.onerror = () => resolve(false);
      reader.readAsText(file);
    });
  }
}
