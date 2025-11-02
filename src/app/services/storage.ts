import { isPlatformBrowser } from '@angular/common';
import { Inject, Injectable, PLATFORM_ID } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class StorageService {
  constructor(@Inject(PLATFORM_ID) private platformId: Object) { } 
  getOrCreate<T>(key: string, data: T) : T {
    // If not in browser, return provided default (no localStorage)
    if (!isPlatformBrowser(this.platformId)) {
      return data;
    }
    try {
      const value = localStorage.getItem(key);
      if (value && value !== 'undefined') {
        return JSON.parse(value) as T;
      }
    } catch (e) {
      console.warn(`getOrCreate data for key: ${key}`, e);
    }
    // Initialize storage with default and return it
    localStorage.setItem(key, JSON.stringify(data));
    return data;
  }
  get<T>(key: string): T | null {
    if (isPlatformBrowser(this.platformId)) {
    const value = localStorage.getItem(key);
    if (!value) return null;

    try {
      // Chỉ parse nếu có vẻ là JSON
      return value.startsWith('{') || value.startsWith('[')
        ? JSON.parse(value)
        : (value as unknown as T);
    } catch {
      return value as unknown as T;
    }
  }
  return null;
}
  set<T>(key: string, data: T): void {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem(key, JSON.stringify(data));
    }
  }
  remove(key: string): void {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem(key);
    }
  }
  clear(): void {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.clear();
    }
  }

}
