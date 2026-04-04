import { create } from 'zustand';

export const useCartStore = create((set) => ({
  cart: [],
  activeTable: null,
  
  setActiveTable: (table) => set({ activeTable: table }),
  
  addToCart: (product) => set((state) => {
    const existing = state.cart.find(item => item.product._id === product._id);
    if (existing) {
      return {
        cart: state.cart.map(item =>
          item.product._id === product._id 
            ? { ...item, quantity: item.quantity + 1, total: (item.quantity + 1) * product.price }
            : item
        )
      };
    }
    return {
      cart: [...state.cart, { product, quantity: 1, total: product.price }]
    };
  }),

  removeFromCart: (productId) => set((state) => ({
    cart: state.cart.filter(item => item.product._id !== productId)
  })),

  updateQuantity: (productId, amount) => set((state) => ({
    cart: state.cart.map(item => {
      if (item.product._id === productId) {
        const newQuantity = Math.max(1, item.quantity + amount);
        return { ...item, quantity: newQuantity, total: newQuantity * item.product.price };
      }
      return item;
    })
  })),

  clearCart: () => set({ cart: [], activeTable: null }),

  getCartTotal: () => {
    return useCartStore.getState().cart.reduce((total, item) => total + item.total, 0);
  }
}));
