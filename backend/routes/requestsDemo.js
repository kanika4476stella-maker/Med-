// Shared demo data for routes
const demoMode = {
  mockStores: [
    { id: '1', name: 'Apollo Pharmacy', address: '123, MG Road', phone: '+91 9876543210', distance: 450, isOnline: true, rating: { average: 4.5, count: 120 } },
    { id: '2', name: 'MedPlus Health', address: '45, Koramangala', phone: '+91 9876543211', distance: 820, isOnline: true, rating: { average: 4.2, count: 98 } },
    { id: '3', name: 'Wellness Forever', address: '78, Indiranagar', phone: '+91 9876543212', distance: 1200, isOnline: false, rating: { average: 4.0, count: 67 } },
    { id: '4', name: 'Netmeds Store', address: '12, HSR Layout', phone: '+91 9876543213', distance: 1850, isOnline: true, rating: { average: 4.7, count: 203 } },
    { id: '5', name: 'GenericsMed', address: '90, Bellandur', phone: '+91 9876543214', distance: 2400, isOnline: true, rating: { average: 3.9, count: 45 } },
  ],
};

module.exports = { demoMode };
