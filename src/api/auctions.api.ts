import type { Auction, Bid } from '../types/auction.types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8555';

export const auctionsApi = {
  getAuctions: async (): Promise<Auction[]> => {
    const response = await fetch(`${API_BASE_URL}/auction`);
    if (!response.ok) throw new Error('Failed to fetch auctions');
    return response.json();
  },

  getAuction: async (id: string): Promise<Auction> => {
    const response = await fetch(`${API_BASE_URL}/auction/${id}`);
    if (!response.ok) throw new Error('Failed to fetch auction');
    return response.json();
  },

  placeBid: async (auctionId: string, userId: string, amount: number): Promise<Bid> => {
    const response = await fetch(`${API_BASE_URL}/bid`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ auctionId, userId, amount }),
    });
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Failed to place bid');
    }
    return response.json();
  },

  createAuction: async (data: Partial<Auction>): Promise<Auction> => {
    const response = await fetch(`${API_BASE_URL}/auction`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error('Failed to create auction');
    return response.json();
  },
};
