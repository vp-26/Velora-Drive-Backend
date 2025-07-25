export interface Car {
   _id: { type: Number };
   carName: string;
   carBrand: string;
   location: string;
   carNumber: string;
   description: string;
   image: string;
   createdAt?: Date;
}
