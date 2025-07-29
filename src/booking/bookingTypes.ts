export interface IBooking {
   bookingId: number;
   carId: number;
   customerId: number;
   startDate: Date;
   endDate: Date;
   fromLocation: string;
   toLocation: string;
   amount: number;
   status: "Pending" | "Confirmed" | "Cancelled";
}

export interface CreateBookingBody {
   carId: number;
   customerId: number;
   startDate: Date | string;
   endDate: Date | string;
   amount: number;
}

export interface UpdateBookingBody {
   bookingId: number;
   carId?: number;
   customerId?: number;
   startDate?: Date | string;
   endDate?: Date | string;
   amount?: number;
   status?: "Pending" | "Confirmed" | "Cancelled";
}
