// ==========================================
// KEMHA B2B Ecommerce - Storage Service
// Typed, SSR-safe localStorage/sessionStorage wrapper
// ==========================================

import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

type StorageType = 'local' | 'session';

@Injectable({
  providedIn: 'root',
})
export class StorageService {
  private platformId = inject(PLATFORM_ID);
  private readonly prefix = 'kemha_';

  // ==========================================
  // localStorage
  // ==========================================

  get<T>(key: string): T | null {
    return this.read<T>('local', key);
  }

  set<T>(key: string, value: T): void {
    this.write('local', key, value);
  }

  remove(key: string): void {
    this.removeKey('local', key);
  }

  has(key: string): boolean {
    return this.readRaw('local', key) !== null;
  }

  // ==========================================
  // sessionStorage
  // ==========================================

  getSession<T>(key: string): T | null {
    return this.read<T>('session', key);
  }

  setSession<T>(key: string, value: T): void {
    this.write('session', key, value);
  }

  removeSession(key: string): void {
    this.removeKey('session', key);
  }

  // ==========================================
  // Bulk operations
  // ==========================================

  clear(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    const storage = window.localStorage;
    const keysToRemove: string[] = [];
    for (let i = 0; i < storage.length; i++) {
      const key = storage.key(i);
      if (key?.startsWith(this.prefix)) {
        keysToRemove.push(key);
      }
    }
    keysToRemove.forEach((key) => storage.removeItem(key));
  }

  // ==========================================
  // Internals
  // ==========================================

  private namespaced(key: string): string {
    return key.startsWith(this.prefix) ? key : `${this.prefix}${key}`;
  }

  private storage(type: StorageType): Storage | null {
    if (!isPlatformBrowser(this.platformId)) {
      return null;
    }
    return type === 'local' ? window.localStorage : window.sessionStorage;
  }

  private readRaw(type: StorageType, key: string): string | null {
    return this.storage(type)?.getItem(this.namespaced(key)) ?? null;
  }

  private read<T>(type: StorageType, key: string): T | null {
    const raw = this.readRaw(type, key);
    if (raw === null) {
      return null;
    }

    try {
      return JSON.parse(raw) as T;
    } catch {
      // Legacy/plain-string values are returned as-is
      return raw as T;
    }
  }

  private write<T>(type: StorageType, key: string, value: T): void {
    const storage = this.storage(type);
    if (!storage) {
      return;
    }

    if (value === undefined || value === null) {
      storage.removeItem(this.namespaced(key));
      return;
    }

    storage.setItem(this.namespaced(key), JSON.stringify(value));
  }

  private removeKey(type: StorageType, key: string): void {
    this.storage(type)?.removeItem(this.namespaced(key));
  }
}
