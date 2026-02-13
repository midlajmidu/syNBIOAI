/**
 * IndexedDB Utility for SYNBIOAI
 * Provides a larger storage capacity than localStorage for genomic datasets.
 */

const DB_NAME = 'synbioai_db';
const STORE_NAME = 'projects';
const DB_VERSION = 1;

/**
 * Initialize the IndexedDB
 */
export const initDB = () => {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, DB_VERSION);

        request.onupgradeneeded = (event) => {
            const db = event.target.result;
            if (!db.objectStoreNames.contains(STORE_NAME)) {
                db.createObjectStore(STORE_NAME, { keyPath: 'id' });
            }
        };

        request.onsuccess = (event) => {
            resolve(event.target.result);
        };

        request.onerror = (event) => {
            reject('IndexedDB error: ' + event.target.errorCode);
        };
    });
};

/**
 * Save all projects to the database
 */
export const saveProjects = async (projects) => {
    const db = await initDB();
    return new Promise((resolve, reject) => {
        const transaction = db.transaction([STORE_NAME], 'readwrite');
        const store = transaction.objectStore(STORE_NAME);

        // Clear existing to sync with our state-based array approach
        // Note: For very large datasets, we might want to update individual projects instead of full sync
        const clearRequest = store.clear();

        clearRequest.onsuccess = () => {
            let count = 0;
            if (projects.length === 0) resolve();

            projects.forEach(project => {
                const addRequest = store.add(project);
                addRequest.onsuccess = () => {
                    count++;
                    if (count === projects.length) resolve();
                };
                addRequest.onerror = (e) => reject(e);
            });
        };

        clearRequest.onerror = (e) => reject(e);
    });
};

/**
 * Get all projects from the database
 */
export const getProjects = async () => {
    const db = await initDB();
    return new Promise((resolve, reject) => {
        const transaction = db.transaction([STORE_NAME], 'readonly');
        const store = transaction.objectStore(STORE_NAME);
        const request = store.getAll();

        request.onsuccess = () => {
            resolve(request.result || []);
        };

        request.onerror = (event) => {
            reject('Error fetching projects: ' + event.target.errorCode);
        };
    });
};

/**
 * Delete a specific project
 */
export const deleteProjectFromDB = async (id) => {
    const db = await initDB();
    return new Promise((resolve, reject) => {
        const transaction = db.transaction([STORE_NAME], 'readwrite');
        const store = transaction.objectStore(STORE_NAME);
        const request = store.delete(id);

        request.onsuccess = () => resolve();
        request.onerror = (e) => reject(e);
    });
};
