export interface IBooking {
   bookingId: number;
   carId: string;
   customerId: string;
   startDate: Date;
   endDate: Date;
   amount: number;
   status: "Pending" | "Confirmed" | "Cancelled";
}

export interface CreateBookingBody {
   carId: string;
   customerId: string;
   startDate: Date | string;
   endDate: Date | string;
   amount: number;
}

export interface UpdateBookingBody {
   bookingId: number;
   carId?: string;
   customerId?: string;
   startDate?: Date | string;
   endDate?: Date | string;
   amount?: number;
   status?: "Pending" | "Confirmed" | "Cancelled";
}
