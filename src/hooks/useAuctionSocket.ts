import { useEffect, useState, useCallback } from 'react';
import { socket } from '../ws/auctions.socket';
import { AuctionStatus } from '../types/auction.types';
import type { Bid } from '../types/auction.types';

export const useAuctionSocket = (auctionId?: string) => {
  const [isConnected, setIsConnected] = useState(socket.connected);

  useEffect(() => {
    if (!socket.connected) {
      socket.connect();
    }

    function onConnect() {
      setIsConnected(true);
      if (auctionId) {
        socket.emit('join_auction', auctionId);
      }
    }

    function onDisconnect() {
      setIsConnected(false);
    }

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);

    // Initial check if already connected
    if (socket.connected) {
      onConnect();
    }

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      // We don't disconnect here because we want to keep the socket alive 
      // when navigating between pages unless the app is unmounted.
      // Global socket instance handles this.
    };
  }, [auctionId]);

  const subscribeToAuctionUpdates = useCallback((
    onBidPlaced: (bid: Bid) => void,
    onStatusChange: (data: { status: AuctionStatus; winnerBidId?: string }) => void
  ) => {
    socket.on('bid_placed', onBidPlaced);
    socket.on('auction_status', onStatusChange);

    return () => {
      socket.off('bid_placed', onBidPlaced);
      socket.off('auction_status', onStatusChange);
    };
  }, []);

  const subscribeToGlobalUpdates = useCallback((onListUpdate: () => void) => {
    socket.on('auction_list_update', onListUpdate);
    return () => {
      socket.off('auction_list_update', onListUpdate);
    };
  }, []);

  return { isConnected, subscribeToAuctionUpdates, subscribeToGlobalUpdates };
};
