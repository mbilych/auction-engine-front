export enum AuctionStatus {
  Created = 'Created',
  Active = 'Active',
  Finished = 'Finished',
}

export interface Bid {
  id: string;
  userId: string;
  amount: number;
  auctionId: string;
  createdAt: string;
  serverTime?: string;
}

export interface Auction {
  id: string;
  title: string;
  thumbnail?: string;
  status: AuctionStatus;
  currentPrice: number;
  minStep: number;
  startsAt: string;
  endsAt: string;
  winnerBidId?: string;
  winnerUserId?: string;
  bids?: Bid[];
  createdAt?: string;
  updatedAt?: string;
}
