export interface Base { id: string }
export interface Store extends Base { name: string; address?: string; city?: string; code?: string; notes?: string; active: boolean; demo?: boolean }
export interface Named extends Base { name: string; active: boolean }
export interface RoutePlan extends Base { name: string; weekdays: number[]; storeIds: string[] }
export interface Product extends Base { barcode: string; name: string; industryId: string; image?: Blob }
export interface Lot extends Base { productId: string; storeId: string; sectorId: string; visitId?: string; visitIds?: string[]; quantity: number; expiresOn: string; notes?: string }
export interface Visit extends Base { storeId: string; startedAt: string; endedAt?: string }
export interface VisitSector extends Base { visitId: string; sectorId: string; status: 'pending' | 'doing' | 'done'; notes?: string }
export interface Photo extends Base { visitId: string; storeId: string; industryId: string; sectorId: string; takenAt: string; notes?: string; blob: Blob }
export interface Issue extends Base { visitId?: string; storeId: string; sectorId: string; industryId: string; productId?: string; type: string; description: string; priority: 'low' | 'medium' | 'high'; status: 'open' | 'solved'; createdAt: string; photoId?: string }
export interface Restock extends Base { name: string; quantity: number; done: boolean }
export interface Setting extends Base { value: unknown }
export interface DashboardData {
  today?: Store; next: Store[]; visitsMonth: number; sectorsDone: number
  expiring: number; expired: number; photos: number; issues: number
}
