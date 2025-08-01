export interface RentalPricing {
   rentalPeriod: string;
   mileageLimit: string;
   rentalCost: string;
}

export interface Car {
   ownerId: number;
   carId: number;
   carName: string;
   carBrand: string;
   locationId: string;
   carNumber: string;
   description: string;
   image: string;
   doors: number;
   passengers: number;
   transmission: string;
   luggage: number;
   airCondition: boolean;
   petrolVehicle: boolean;
   sunroof: boolean;
   carType: string;
   insurance: boolean;
   rentalPricing: RentalPricing[];
}
