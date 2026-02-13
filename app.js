// Main application logic
import { auth, db, storage } from './firebase-config.js';
import { 
    onAuthStateChanged,
    signOut 
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { 
    collection,
    query,
    where,
    getDocs,
    doc,
    getDoc,
    setDoc,
    updateDoc,
    deleteDoc,
    addDoc,
    orderBy,
    limit,
    startAfter
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

// Global utility functions
export const appUtils = {
    // Check authentication state
    checkAuth: async function(requiredRole = null) {
        return new Promise((resolve, reject) => {
            onAuthStateChanged(auth, async (user) => {
                if (!user) {
                    reject('No user logged in');
                    window.location.href = 'login.html';
                    return;
                }
                
                if (requiredRole) {
                    const userDoc = await getDoc(doc(db, 'users', user.uid));
                    if (userDoc.exists() && userDoc.data().role === requiredRole) {
                        resolve(user);
                    } else {
                        reject('Unauthorized access');
                        window.location.href = 'login.html';
                    }
                } else {
                    resolve(user);
                }
            });
        });
    },
    
    // Format date
    formatDate: function(dateString) {
        const date = new Date(dateString);
        return date.toLocaleString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    },
    
    // Calculate distance between two coordinates (Haversine formula)
    calculateDistance: function(lat1, lon1, lat2, lon2) {
        const R = 6371; // Earth's radius in km
        const dLat = (lat2 - lat1) * Math.PI / 180;
        const dLon = (lon2 - lon1) * Math.PI / 180;
        const a = 
            Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
            Math.sin(dLon/2) * Math.sin(dLon/2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
        return (R * c).toFixed(1);
    },
    
    // Show notification
    showNotification: function(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <span>${message}</span>
            <button onclick="this.parentElement.remove()">&times;</button>
        `;
        document.body.appendChild(notification);
        
        // Auto-remove after 5 seconds
        setTimeout(() => {
            if (notification.parentElement) {
                notification.remove();
            }
        }, 5000);
    },
    
    // Check if user can claim more food (daily limit)
    canClaimFood: async function(userId) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        const claimsQuery = query(
            collection(db, 'claims'),
            where('volunteerId', '==', userId),
            where('claimTime', '>=', today.toISOString())
        );
        
        const snapshot = await getDocs(claimsQuery);
        return snapshot.size < 3; // Max 3 claims per day
    },
    
    // Get user statistics
    getUserStats: async function(userId, role) {
        let stats = {
            total: 0,
            active: 0,
            completed: 0
        };
        
        if (role === 'hotel') {
            const postsQuery = query(
                collection(db, 'foodPosts'),
                where('hotelId', '==', userId)
            );
            const snapshot = await getDocs(postsQuery);
            snapshot.forEach(doc => {
                stats.total++;
                if (doc.data().status === 'available') stats.active++;
                if (doc.data().status === 'claimed' || doc.data().status === 'delivered') stats.completed++;
            });
        } else if (role === 'volunteer') {
            const claimsQuery = query(
                collection(db, 'claims'),
                where('volunteerId', '==', userId)
            );
            const snapshot = await getDocs(claimsQuery);
            snapshot.forEach(doc => {
                stats.total++;
                if (doc.data().status === 'claimed') stats.active++;
                if (doc.data().status === 'delivered') stats.completed++;
            });
        }
        
        return stats;
    }
};

// Export for use in other files
export { auth, db, storage };