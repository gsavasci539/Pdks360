import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';
import { api } from './api';

interface SyncQueueItem {
  id: string;
  endpoint: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  data?: any;
  timestamp: number;
  retryCount: number;
}

class OfflineSyncService {
  private syncQueue: SyncQueueItem[] = [];
  private isOnline: boolean = true;
  private syncInProgress: boolean = false;

  constructor() {
    this.initialize();
  }

  private async initialize() {
    // Load existing sync queue
    try {
      const queueData = await AsyncStorage.getItem('syncQueue');
      if (queueData) {
        this.syncQueue = JSON.parse(queueData);
      }
    } catch (error) {
      console.error('Error loading sync queue:', error);
    }

    // Listen to network status
    NetInfo.addEventListener((state) => {
      this.isOnline = state.isConnected ?? false;
      if (this.isOnline && this.syncQueue.length > 0) {
        this.processSyncQueue();
      }
    });
  }

  private async saveSyncQueue() {
    try {
      await AsyncStorage.setItem('syncQueue', JSON.stringify(this.syncQueue));
    } catch (error) {
      console.error('Error saving sync queue:', error);
    }
  }

  async addToQueue(endpoint: string, method: 'GET' | 'POST' | 'PUT' | 'DELETE', data?: any) {
    const queueItem: SyncQueueItem = {
      id: `${Date.now()}-${Math.random()}`,
      endpoint,
      method,
      data,
      timestamp: Date.now(),
      retryCount: 0,
    };

    this.syncQueue.push(queueItem);
    await this.saveSyncQueue();

    if (this.isOnline && !this.syncInProgress) {
      this.processSyncQueue();
    }
  }

  private async processSyncQueue() {
    if (this.syncInProgress || this.syncQueue.length === 0 || !this.isOnline) {
      return;
    }

    this.syncInProgress = true;

    while (this.syncQueue.length > 0 && this.isOnline) {
      const item = this.syncQueue[0];

      try {
        await this.executeRequest(item);
        this.syncQueue.shift(); // Remove successfully synced item
        await this.saveSyncQueue();
      } catch (error) {
        console.error('Sync failed for item:', item, error);
        item.retryCount++;

        if (item.retryCount >= 3) {
          // Max retries reached, remove item
          this.syncQueue.shift();
          await this.saveSyncQueue();
        } else {
          // Move to end of queue to try other items first
          this.syncQueue.shift();
          this.syncQueue.push(item);
          await this.saveSyncQueue();
          break; // Wait for next sync cycle
        }
      }
    }

    this.syncInProgress = false;
  }

  private async executeRequest(item: SyncQueueItem) {
    switch (item.method) {
      case 'GET':
        return await api.get(item.endpoint);
      case 'POST':
        return await api.post(item.endpoint, item.data);
      case 'PUT':
        return await api.put(item.endpoint, item.data);
      case 'DELETE':
        return await api.delete(item.endpoint);
      default:
        throw new Error(`Unsupported method: ${item.method}`);
    }
  }

  async clearQueue() {
    this.syncQueue = [];
    await this.saveSyncQueue();
  }

  getQueueStatus() {
    return {
      length: this.syncQueue.length,
      isOnline: this.isOnline,
      syncInProgress: this.syncInProgress,
    };
  }
}

export const offlineSyncService = new OfflineSyncService();
