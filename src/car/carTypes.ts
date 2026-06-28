export interface RentalPricing {
   rentalPeriod: string;
   rentalCost: string;
}

export interface Car {
   carId: number;
   brandId: number;
   modelId: number;
   image: string;
   doors: number;
   passengers: number;
   transmission: string;

   airCondition: boolean;
   petrolVehicle: boolean;
   sunroof: boolean;
   insurance: boolean;
   rentalPricing: RentalPricing[];
   isActive: boolean
}
