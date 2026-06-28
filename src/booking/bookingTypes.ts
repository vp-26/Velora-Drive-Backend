export interface CreateBookingBody {
   carId: number;
   customerId: number;
   destination: string;
   startDate: string | Date;
   endDate: string | Date;
   price: number; 
   bookingReason?: string | null;
}

export interface UpdateBookingBody {
   bookingId: number;
   carId?: number;
   customerId?: number;
   bookingReason?: string | null;
   destination?: string;
   startDate?: string | Date;
   endDate?: string | Date;
   price?: number;
   status?: "Pending" | "Confirmed" | "Cancelled" | "Complete";
   totalDays?: number;
}
