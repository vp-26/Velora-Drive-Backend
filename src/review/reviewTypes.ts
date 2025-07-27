export interface IReview {
   carId: string;
   userId: string;
   rating: number; // 1 to 5
   comment: string;
   createdAt?: Date;
}
