
import { Dexie, type Table } from 'dexie';
import { MandalaImage, ChatMessage } from '../types';

export class ZenDatabase extends Dexie {
  images!: Table<MandalaImage>;
  chatHistory!: Table<ChatMessage>;

  constructor() {
    // Initialize Dexie with the database name
    super('ZenStudioDB');
    
    // Define the database schema.
    // The version() method is inherited from the Dexie base class.
    // We use .stores() to define primary keys and indexes for each table.
    this.version(1).stores({
      images: 'id, createdAt, style', 
      chatHistory: 'id, timestamp'
    });
  }

  // Save a generated image metadata to the local gallery
  async saveImage(image: MandalaImage) {
    return await this.images.add(image);
  }

  // Retrieve all saved images, ordered by creation date (newest first)
  async getAllImages() {
    return await this.images.orderBy('createdAt').reverse().toArray();
  }

  // Remove a specific image from the local gallery
  async deleteImage(id: string) {
    return await this.images.delete(id);
  }

  // Clear all saved images from the database
  async clearAll() {
    return await this.images.clear();
  }
}

// Export a singleton instance of the database
export const db = new ZenDatabase();
